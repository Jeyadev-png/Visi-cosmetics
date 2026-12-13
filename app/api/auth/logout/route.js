import { handle, sameOrigin } from "@/lib/http";
import { endSession } from "@/lib/customer";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await endSession();
});
