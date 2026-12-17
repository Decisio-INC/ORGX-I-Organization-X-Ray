import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/db/repository";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "orgx-platform",
    dataMode: isSupabaseConfigured() ? "supabase" : "local-sqlite",
    timestamp: new Date().toISOString(),
  });
}
