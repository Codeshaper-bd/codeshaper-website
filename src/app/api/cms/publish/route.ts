import { spawn } from "node:child_process";
import path from "node:path";
import { NextResponse } from "next/server";
import { acceptsPublish } from "@/lib/credentials.mjs";
import { tooMany } from "@/lib/intake";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  // only the CMS may ask for an update, with the publish secret and no other
  if (!acceptsPublish(request.headers.get("authorization"))) return NextResponse.json({ ok: false }, { status: 401 });
  // counted after the check, so a stranger cannot use up the CMS's allowance
  if (tooMany(request, "publish")) return NextResponse.json({ ok: false }, { status: 429 });
  const body = await request.json().catch(() => null);
  const id = Number(body?.id);
  if (!Number.isInteger(id) || id < 1) return NextResponse.json({ ok: false }, { status: 422 });

  // It must outlive this request — and, in production, this process: the
  // worker restarts the website (SITE_RESTART, e.g. `pm2 restart …`), and
  // PM2's restart tree-kills every descendant of this process (SIGINT,
  // then SIGKILL), which used to kill the worker before it could report
  // "live" or release its lock. `--launcher` makes publish.mjs spawn the
  // real worker detached through a one-shot launcher that exits at once,
  // orphaning the worker to init: no longer a descendant of this process,
  // PM2 cannot see it. `detached: true` alone would not do — it only
  // changes the session, the parent stays this process. See publish.mjs.
  const root = process.cwd();
  spawn(process.execPath, [path.join(root, "scripts", "publish.mjs"), "--launcher", String(id), new URL(request.url).origin.replace(/host.docker.internal/, "127.0.0.1")], { cwd: root, detached: true, stdio: "ignore", windowsHide: true }).unref();
  return NextResponse.json({ ok: true }, { status: 202 });
}
