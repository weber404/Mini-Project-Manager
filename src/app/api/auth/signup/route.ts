import { NextRequest } from "next/server";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import User from "@/models/User";
import { signupSchema } from "@/schemas/auth";
import { signToken, AUTH_COOKIE_NAME } from "@/lib/jwt";
import { getAuthCookieOptions, toSafeUser } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/api-response";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) {
      return errorResponse("Invalid JSON payload", 400);
    }

    const validationResult = signupSchema.safeParse(body);
    if (!validationResult.success) {
      const fieldErrors: Record<string, string[]> = {};
      validationResult.error.issues.forEach((issue) => {
        const field = issue.path.join(".");
        if (!fieldErrors[field]) fieldErrors[field] = [];
        fieldErrors[field].push(issue.message);
      });
      return errorResponse("Validation failed", 400, fieldErrors);
    }

    const { name, email, password } = validationResult.data;

    await connectDB();

    const normalizedEmail = email.toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail }).exec();

    if (existingUser) {
      return errorResponse("An account with this email address already exists", 409);
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = signToken({
      userId: newUser._id.toString(),
      email: newUser.email,
    });

    const cookieStore = await cookies();
    cookieStore.set(AUTH_COOKIE_NAME, token, getAuthCookieOptions());

    const safeUser = toSafeUser(newUser);

    return successResponse(safeUser, "Account created successfully", 201);
  } catch (error) {
    console.error("Signup error:", error);
    let message = "An unexpected error occurred during signup";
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
