import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME, getCurrentSession } from "@/lib/auth/session";
import { deleteUserAccountAndOwnedData } from "@/lib/db/repository";

export async function DELETE() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const result = deleteUserAccountAndOwnedData(session.userId);
  const res = NextResponse.json({ deleted: true, ...result });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
  return res;
}
