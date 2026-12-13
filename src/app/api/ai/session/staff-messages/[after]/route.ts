import { aiGateway } from "@/lib/ai/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type Context = { params: Promise<{ after: string }> };

export const GET = async (request: Request, { params }: Context) => aiGateway()("session.staffMessages", request, (await params).after);
