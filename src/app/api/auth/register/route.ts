import { NextResponse } from "next/server";
import { z } from "zod";
import { SESSION_COOKIE_NAME, signSessionToken } from "@/lib/auth/session";
import { registerUser } from "@/lib/db/repository";
import { sendTransactionalEmail } from "@/lib/email/mailer";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

const RegisterSchema = z.object({
  email: z.string().email(),
  fullName: z.string().trim().min(2).max(100),
  roleTitle: z.string().trim().max(100).optional(),
  password: z.string().min(8).max(128),
});

export async function POST(req: Request) {
  const limit = checkRateLimit({
    key: `register:${getClientIp(req)}`,
    maxRequests: 20,
    windowMs: 60_000,
  });
  if (!limit.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please wait a minute." },
      { status: 429 }
    );
  }
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid registration input", issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const user = registerUser(parsed.data);
    await sendTransactionalEmail({
      to: user.email,
      template: "welcome",
      subject: "Welcome to ORGX — Organization X-Ray",
      text: `Hello ${user.fullName}, your ORGX workspace is ready. Create your organization profile to run your diagnostic.`,
    });
    const token = signSessionToken({
      userId: user.id,
      email: user.email,
      fullName: user.fullName,
    });

    const isHttps =
      req.headers.get("x-forwarded-proto") === "https" ||
      new URL(req.url).protocol === "https:";
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    if (err instanceof Error && err.message === "EMAIL_EXISTS") {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Failed to register user." },
      { status: 500 }
    );
  }
}
