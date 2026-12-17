import { NextResponse } from "next/server";
import { getCurrentSession } from "@/lib/auth/session";
import { getUserById } from "@/lib/db/repository";

export async function GET() {
  const session = await getCurrentSession();
  if (!session) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  const user = getUserById(session.userId);
  if (!user) {
    return NextResponse.json({ user: null }, { status: 401 });
  }
  return NextResponse.json({ user });
}
