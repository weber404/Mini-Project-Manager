import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { loginSchema } from "@/schemas/auth";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/jwt";
import { getAuthCookieOptions, toSafeUser } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON payload", 400);
    }

    const validationResult = loginSchema.safeParse(body);
    if (!validationResult.success) {
      const fieldErrors: Record<string, string[]> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        if (!fieldErrors[field]) fieldErrors[field] = [];
        fieldErrors[field].push(issue.message);
      });
      return errorResponse("Validation failed", 400, fieldErrors);
    }

    const { email, password } = validationResult.data;

    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();
    // Retrieve user and explicitly include password hash
    const user = await User.findOne({ email: normalizedEmail }).select("+password").exec();

    if (!user || !user.password) {
      return errorResponse("Invalid email or password", 401);
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return errorResponse("Invalid email or password", 401);
    }

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
    });

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    const safeUser = toSafeUser(user);

    return successResponse(safeUser, "Logged in successfully", 200);
  } catch (error) {
    console.error("Login error:", error);
    let message = "An unexpected error occurred during login";
    let status = 500;

    if (error instanceof Error) {
      if (error.message.includes("bad auth") || error.message.includes("authentication failed")) {
        message = "MongoDB authentication failed: Incorrect username or password. Please check your Database User credentials in MongoDB Atlas (under Database Access).";
        status = 503;
      } else if (
        error.name === "MongooseServerSelectionError" ||
        error.message.includes("ECONNREFUSED") ||
        error.message.includes("buffering timed out") ||
        error.message.includes("topology was destroyed")
      ) {
        message = "Database connection failed. Please verify that your MongoDB Atlas URI is set in .env.local and network access / IP whitelist is enabled.";
        status = 503;
      }
    }

    return errorResponse(message, status);
  }
}
