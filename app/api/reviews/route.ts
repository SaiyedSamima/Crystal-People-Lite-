import { NextResponse } from "next/server";
import { askAI, currentUser, db } from "@/lib/server";
import { currentMonth, DIMENSIONS, employees } from "@/lib/users";

const GOALS = `From a manager's monthly review comment, extract at most 2 concrete goals for the employee's next month.
Use only what the comment says or clearly implies. Do not invent goals. If the comment names no next step, return none.
Return {"goals":[string]}, each goal under 20 words, starting with a verb.`;

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

export async function GET() {
  const user = await currentUser();
  if (!user) return fail("Please sign in", 401);
  let query = db().from("reviews").select("*").order("month", { ascending: false });
  // Employees only ever receive their own rows
  if (user.role === "employee") query = query.eq("employee_id", user.id);
  const { data, error } = await query;
  if (error) return fail(error.message, 500);
  return NextResponse.json({ user, reviews: data });
}

export async function POST(req: Request) {
  const user = await currentUser();
  if (user?.role !== "manager") return fail("Managers only", 403);
  const body = await req.json();
  const comment = String(body.comment ?? "").trim();
  if (!employees.some((e) => e.id === body.employee_id)) return fail("Unknown employee", 400);
  if (!comment || comment.length > 2000) return fail("Comment must be 1 to 2000 characters", 400);
  if (DIMENSIONS.some(([k]) => !Number.isInteger(body[k]) || body[k] < 1 || body[k] > 5))
    return fail("Scores must be 1 to 5", 400);

  // Goals are for next month's follow-up. A failed AI call just means no goals.
  let goals: string[] = [];
  try {
    const r = await askAI(GOALS, { comment });
    goals = (Array.isArray(r.goals) ? r.goals : [])
      .filter((g: unknown) => typeof g === "string" && g.trim())
      .slice(0, 2)
      .map((g: string) => g.slice(0, 200));
  } catch (e) {
    console.error(e);
  }

  // One row per employee per month: submitting again updates it
  const { error } = await db().from("reviews").upsert(
    {
      employee_id: body.employee_id,
      month: currentMonth(),
      output_quality: body.output_quality,
      attendance: body.attendance,
      teamwork: body.teamwork,
      comment,
      goals,
      created_at: new Date().toISOString(),
    },
    { onConflict: "employee_id,month" },
  );
  if (error) return fail(error.message, 500);
  return NextResponse.json({ ok: true });
}
