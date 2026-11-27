import { cookies } from "next/headers";
import { AUTH_COOKIE_NAME } from "@/lib/jwt";
import { getAuthCookieOptions } from "@/lib/auth";
import { successResponse } from "@/lib/api-response";

export async function POST() {
  try {
    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, "", {
      ...getAuthCookieOptions(),
      maxAge: 0,
    });

    return successResponse({ loggedOut: true }, "Logged out successfully", 200);
  } catch (error) {
    console.error("Logout error:", error);
    return successResponse({ loggedOut: true }, "Logged out successfully", 200);
  }
}
