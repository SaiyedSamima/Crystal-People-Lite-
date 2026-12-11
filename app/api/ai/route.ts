import { NextResponse } from "next/server";
import { askAI, currentUser, db } from "@/lib/server";
import { currentMonth } from "@/lib/users";

const CHECK = `You review a manager's monthly performance check-in before it is saved. Scores are 1 (poor) to 5 (excellent).
Report only real problems: a comment that contradicts a score, a low or high score with no supporting example, vague wording, or remarks about personality or personal life instead of work.
Return {"verdict":"good"|"needs_work","issues":[string],"rewrite":string}. At most 3 short issues.
"rewrite" is a clearer version of the comment. Never invent facts, numbers or events: use [add example] where a detail is missing. If the verdict is good, return empty issues and an empty rewrite.`;

const TREND = `You summarise an employee's monthly check-ins for that employee and their manager. Scores are 1 to 5.
Use only the data given. Plain English, supportive and direct.
Return {"summary":string,"actions":[string]}: a summary of at most 60 words on the trend, and 1 to 3 concrete actions for next month aimed at the weakest areas. If there is only one month, say a trend cannot be judged yet.`;

const PROGRESS = `A manager is drafting this month's check-in comment. Last month they set the goals below.
For each goal say whether the draft comment shows evidence of progress. Use only the comment text.
Return {"results":[{"goal":string,"status":"progress"|"no_evidence"|"unclear","note":string}]}.
"note" is one short sentence quoting or pointing at the evidence, or saying the comment does not mention the goal. Never guess.`;

const PREP = `You prepare a manager for a 1:1 with one employee. Input is their monthly check-ins (oldest first), scores 1 to 5.
Use only the data given. Do not judge the person's character.
Return {"changes":[string],"questions":[string]}: up to 3 specific changes over time that link a score movement to what the comments say, and 2 open questions to ask the employee. If there is only one month, say little can be compared yet.`;

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) return NextResponse.json({ error: "Please sign in" }, { status: 401 });
  const body = await req.json();
  try {
    if (body.type === "check") {
      if (user.role !== "manager") return NextResponse.json({ error: "Managers only" }, { status: 403 });
      // No names are sent to the AI provider
      const { output_quality, attendance, teamwork } = body;
      const comment = String(body.comment ?? "").slice(0, 2000);
      return NextResponse.json(await askAI(CHECK, { output_quality, attendance, teamwork, comment }));
    }
    if (body.type === "progress" || body.type === "prep") {
      if (user.role !== "manager") return NextResponse.json({ error: "Managers only" }, { status: 403 });
      const emp = String(body.employee_id);
      if (body.type === "prep") {
        const { data, error } = await db().from("reviews")
          .select("month, output_quality, attendance, teamwork, comment")
          .eq("employee_id", emp).order("month", { ascending: false }).limit(6);
        if (error) throw new Error(error.message);
        if (!data?.length) return NextResponse.json({ error: "No reviews yet" }, { status: 404 });
        return NextResponse.json(await askAI(PREP, data.reverse()));
      }
      const { data, error } = await db().from("reviews").select("goals")
        .eq("employee_id", emp).lt("month", currentMonth()).neq("goals", "{}")
        .order("month", { ascending: false }).limit(1);
      if (error) throw new Error(error.message);
      const goals = data?.[0]?.goals;
      if (!goals?.length) return NextResponse.json({ error: "No goals from a previous month" }, { status: 404 });
      return NextResponse.json(await askAI(PROGRESS, { goals, comment: String(body.comment ?? "").slice(0, 2000) }));
    }
    const id = user.role === "employee" ? user.id : String(body.employee_id);
    const { data, error } = await db()
      .from("reviews")
      .select("month, output_quality, attendance, teamwork, comment")
      .eq("employee_id", id)
      .order("month", { ascending: false })
      .limit(3);
    if (error) throw new Error(error.message);
    if (!data?.length) return NextResponse.json({ error: "No reviews yet" }, { status: 404 });
    return NextResponse.json(await askAI(TREND, data.reverse()));
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "AI is unavailable right now. Try again shortly." }, { status: 502 });
  }
}
