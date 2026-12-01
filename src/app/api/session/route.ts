import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  return Response.json(
    { user: user ? { email: user.email, isAdmin: user.isAdmin } : null },
    { headers: { "cache-control": "private, no-store" } },
  );
}
