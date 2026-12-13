import { NextResponse } from "next/server";
import { runMigrations } from "@/lib/db/migrate";
import { clearExpiredCache } from "@/lib/tmdb/client";
import { APP_VERSION, SOURCE_TREE } from "@/lib/app-version";

const startTime = Date.now();
let dbReady = false;
let lastDbError = "";

export async function GET() {
  if (!dbReady) {
    try {
      await runMigrations();
      dbReady = true;
    } catch (error) {
      // DB not available yet
      const message = error instanceof Error ? error.message : String(error);
      if (message !== lastDbError) {
        lastDbError = message;
        console.warn(`[health] database not ready: ${message}`);
      }
    }
  }

  // Periodically clear expired cache (best-effort)
  if (dbReady) {
    clearExpiredCache().catch(() => {});
  }

  return NextResponse.json({
    status: "ok",
    app: "ye-cinema",
    version: APP_VERSION,
    source_tree: SOURCE_TREE,
    uptime: Math.floor((Date.now() - startTime) / 1000),
    database: dbReady ? "connected" : "pending",
  });
}
