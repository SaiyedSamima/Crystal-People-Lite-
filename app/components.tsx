"use client";
import { useState } from "react";
import { DIMENSIONS, type Review } from "@/lib/users";

export async function api(url: string, body?: unknown, method = body ? "POST" : "GET") {
  const res = await fetch(url, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Something went wrong");
  return json;
}

export function Header({ title }: { title: string }) {
  async function logout() {
    await api("/api/login", undefined, "DELETE");
    location.href = "/";
  }
  return (
    <header>
      <h1>{title}</h1>
      <button className="secondary" onClick={logout}>Sign out</button>
    </header>
  );
}

export function Timeline({ reviews }: { reviews: Review[] }) {
  if (!reviews.length) return <p>No reviews yet.</p>;
  return (
    <ol className="timeline">
      {reviews.map((r) => (
        <li key={r.id} className="card">
          <h3>{new Date(`${r.month}-01T00:00:00`).toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h3>
          <div className="scores">
            {DIMENSIONS.map(([key, label]) => (
              <span key={key}>{label} <b>{r[key]}/5</b></span>
            ))}
          </div>
          <p>{r.comment}</p>
        </li>
      ))}
    </ol>
  );
}

export function Trend({ employeeId }: { employeeId?: string }) {
  const [result, setResult] = useState<{ summary: string; actions: string[] } | null>(null);
  const [status, setStatus] = useState("");

  async function run() {
    setStatus("Thinking…");
    try {
      setResult(await api("/api/ai", { type: "trend", employee_id: employeeId }));
      setStatus("");
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <section className="card ai">
      <button onClick={run}>Summarise last 3 reviews with AI</button>
      {status && <p>{status}</p>}
      {result && (
        <>
          <p>{result.summary}</p>
          <ul>{result.actions?.map((a) => <li key={a}>{a}</li>)}</ul>
          <small>AI-generated. Check it against the reviews below.</small>
        </>
      )}
    </section>
  );
}

type Progress = { results: { goal: string; status: string; note: string }[] };
const STATUS: Record<string, string> = { progress: "Progress shown", no_evidence: "Not mentioned", unclear: "Unclear" };

export function Goals({ goals, employeeId, comment }: { goals: string[]; employeeId: string; comment: string }) {
  const [result, setResult] = useState<Progress | null>(null);
  const [status, setStatus] = useState("");
  if (!goals.length) return null;

  async function run() {
    setStatus("Checking…");
    try {
      setResult(await api("/api/ai", { type: "progress", employee_id: employeeId, comment }));
      setStatus("");
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <div className="ai card">
      <b>Goals from last month</b>
      <ul>{goals.map((g) => <li key={g}>{g}</li>)}</ul>
      <button className="secondary" disabled={!comment.trim()} onClick={run}>Check my draft against these goals</button>
      {status && <p>{status}</p>}
      {result?.results?.map((r) => (
        <p key={r.goal}><b>{STATUS[r.status] ?? r.status}:</b> {r.goal}<br /><small>{r.note}</small></p>
      ))}
    </div>
  );
}

export function Prep({ employeeId }: { employeeId: string }) {
  const [result, setResult] = useState<{ changes: string[]; questions: string[] } | null>(null);
  const [status, setStatus] = useState("");

  async function run() {
    setStatus("Preparing…");
    try {
      setResult(await api("/api/ai", { type: "prep", employee_id: employeeId }));
      setStatus("");
    } catch (e) {
      setStatus((e as Error).message);
    }
  }

  return (
    <section className="card ai">
      <button onClick={run}>Prepare for 1:1 with AI</button>
      {status && <p>{status}</p>}
      {result && (
        <>
          <b>What changed</b>
          <ul>{result.changes?.map((c) => <li key={c}>{c}</li>)}</ul>
          <b>Questions to ask</b>
          <ul>{result.questions?.map((q) => <li key={q}>{q}</li>)}</ul>
          <small>AI-generated from the reviews. You decide what matters.</small>
        </>
      )}
    </section>
  );
}
