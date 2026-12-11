"use client";
import { useState } from "react";
import { users } from "@/lib/users";
import { api } from "./components";

export default function Login() {
  const [id, setId] = useState(users[0].id);
  const [error, setError] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const user = await api("/api/login", { id });
      location.href = `/${user.role}`;
    } catch (err) {
      setError((err as Error).message);
    }
  }

  return (
    <form className="card" onSubmit={submit}>
      <h1>Crystal People</h1>
      <p>Demo sign-in: choose a user.</p>
      <select value={id} onChange={(e) => setId(e.target.value)}>
        {users.map((u) => <option key={u.id} value={u.id}>{u.name} ({u.role})</option>)}
      </select>
      <button>Sign in</button>
      {error && <p>{error}</p>}
    </form>
  );
}
