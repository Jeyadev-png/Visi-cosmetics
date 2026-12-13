import { handle, sameOrigin } from "@/lib/http";
import { logout } from "@/lib/auth";

export const POST = handle(async (req) => {
  sameOrigin(req);
  await logout();
});
