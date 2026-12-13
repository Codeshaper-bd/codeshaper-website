import { aiGateway } from "@/lib/ai/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const POST = async (request: Request) => aiGateway()("session.typing", request);
