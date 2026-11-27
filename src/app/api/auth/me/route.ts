import { getAuthenticatedUser, toSafeUser } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();

    if (!user) {
      return errorResponse("Unauthorized. Please log in.", 401);
    }

    const safeUser = toSafeUser(user);

    return successResponse(safeUser, "User retrieved successfully", 200);
  } catch (error) {
    console.error("Auth me error:", error);
    return errorResponse("An unexpected error occurred", 500);
  }
}
