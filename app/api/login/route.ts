import { NextResponse } from "next/server";
import { sessionValue } from "@/lib/server";
import { users } from "@/lib/users";

export async function POST(req: Request) {
  const { id } = await req.json();
  const user = users.find((u) => u.id === id);
  if (!user) return NextResponse.json({ error: "Unknown user" }, { status: 401 });
  const res = NextResponse.json(user);
  res.cookies.set("session", sessionValue(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete("session");
  return res;
}
