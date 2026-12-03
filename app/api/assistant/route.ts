import { handleAssistant, type AssistantEnv } from "@/lib/assistant-service";
import { serverEnv } from "@/lib/server-env";

export const dynamic = "force-dynamic";
const handle = (request: Request) => handleAssistant(request, serverEnv() as unknown as AssistantEnv);
export const GET = handle;
export const POST = handle;
