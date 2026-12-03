import { handleWaitlist, type WaitlistEnv } from "@/lib/waitlist-service";
import { serverEnv } from "@/lib/server-env";

export const dynamic = "force-dynamic";
const handle = (request: Request) => handleWaitlist(request, serverEnv() as unknown as WaitlistEnv);
export const GET = handle;
export const POST = handle;
export const DELETE = handle;
