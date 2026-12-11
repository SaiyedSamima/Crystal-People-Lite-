"use client";
import { useEffect, useState } from "react";
import { currentMonth, DIMENSIONS, employees, type Review } from "@/lib/users";
import { api, Goals, Header, Prep, Timeline, Trend } from "../components";

type Check = { verdict: "good" | "needs_work"; issues: string[]; rewrite: string };
const blank = { output_quality: 0, attendance: 0, teamwork: 0, comment: "" };

export default function Manager() {
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [selected, setSelected] = useState(employees[0].id);
  const [form, setForm] = useState(blank);
  const [check, setCheck] = useState<Check | null>(null);
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const data = await api("/api/reviews");
      if (data.user.role !== "manager") location.href = "/";
      else setReviews(data.reviews);
    } catch (e) {
      setStatus((e as Error).message);
    }
  }
  useEffect(() => { load(); }, []);

  // Fill the form with this month's review, if there is one
  useEffect(() => {
    const r = reviews?.find((x) => x.employee_id === selected && x.month === currentMonth());
    setForm(r ? { output_quality: r.output_quality, attendance: r.attendance, teamwork: r.teamwork, comment: r.comment } : blank);
    setCheck(null);
  }, [selected, reviews]);

  const complete = DIMENSIONS.every(([k]) => form[k] > 0) && form.comment.trim() !== "";
  const lastGoals = reviews
    ?.filter((r) => r.employee_id === selected && r.month < currentMonth() && r.goals?.length)
    .sort((a, b) => b.month.localeCompare(a.month))[0]?.goals ?? [];
  const done = new Set(reviews?.filter((r) => r.month === currentMonth()).map((r) => r.employee_id));

  function edit(patch: Partial<typeof blank>) {
    setForm({ ...form, ...patch });
    setCheck(null); // an old AI check no longer applies
    setStatus("");
  }

  async function run(action: () => Promise<void>) {
    setBusy(true);
    try { await action(); } catch (e) { setStatus((e as Error).message); }
    setBusy(false);
  }

  const save = () => run(async () => {
    await api("/api/reviews", { ...form, employee_id: selected });
    await load();
    setStatus("Review saved.");
  });

  // First submit runs the AI check. A clean result saves straight away.
  const submit = () => run(async () => {
    setStatus("Checking review…");
    let result: Check;
    try {
      result = await api("/api/ai", { type: "check", ...form });
    } catch (e) {
      setCheck({ verdict: "needs_work", issues: [(e as Error).message], rewrite: "" });
      setStatus("");
      return;
    }
    if (result.verdict === "good") await save();
    else { setCheck(result); setStatus(""); }
  });

  return (
    <>
      <Header title="Manager dashboard" />
      {!reviews ? <p>{status || "Loading…"}</p> : (
        <div className="grid">
          <nav className="card">
            <b>{done.size}/{employees.length} reviewed this month</b>
            {employees.map((e) => (
              <button key={e.id} className={e.id === selected ? "item active" : "item"} onClick={() => { setSelected(e.id); setStatus(""); }}>
                {e.name} <span>{done.has(e.id) ? "✓" : "Pending"}</span>
              </button>
            ))}
          </nav>
          <main>
            <section className="card">
              <h2>{employees.find((e) => e.id === selected)?.name}: {currentMonth()}</h2>
              {DIMENSIONS.map(([key, label]) => (
                <fieldset key={key}>
                  <legend>{label}</legend>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <button key={n} aria-pressed={form[key] === n} className={form[key] === n ? "score active" : "score"} onClick={() => edit({ [key]: n })}>{n}</button>
                  ))}
                </fieldset>
              ))}
              <Goals key={selected + lastGoals.join()} goals={lastGoals} employeeId={selected} comment={form.comment} />
              <textarea rows={4} maxLength={2000} placeholder="What went well, what to improve, with an example" value={form.comment} onChange={(e) => edit({ comment: e.target.value })} />
              {check && (
                <div className="ai card">
                  <b>Before you save</b>
                  <ul>{check.issues?.map((i) => <li key={i}>{i}</li>)}</ul>
                  {check.rewrite && (
                    <>
                      <p><i>{check.rewrite}</i></p>
                      <button className="secondary" onClick={() => edit({ comment: check.rewrite })}>Use this wording</button>
                    </>
                  )}
                  <button disabled={busy} onClick={save}>Save as written</button>
                </div>
              )}
              {!check && <button disabled={!complete || busy} onClick={submit}>Submit review</button>}
              {status && <p role="status">{status}</p>}
            </section>
            <Prep key={"p" + selected} employeeId={selected} />
            <Trend key={selected} employeeId={selected} />
            <Timeline reviews={reviews.filter((r) => r.employee_id === selected)} />
          </main>
        </div>
      )}
    </>
  );
}
