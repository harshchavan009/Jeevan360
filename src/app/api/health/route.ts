import fs from "node:fs";
import path from "node:path";
import { NextResponse } from "next/server";
import { isDemoMode, isSupabaseConfigured } from "@/lib/env";

export async function GET() {
  const dbPath = path.join(process.cwd(), ".data", "jeevan360-db.json");
  return NextResponse.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptimeSeconds: Math.round(process.uptime()),
    authMode: isSupabaseConfigured() ? "supabase" : isDemoMode() ? "local_demo_file_store" : "unconfigured",
    storageReady: fs.existsSync(dbPath),
  });
}
