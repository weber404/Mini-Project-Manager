import { cookies } from "next/headers";
import connectDB from "@/lib/mongodb";
import User, { IUserDocument } from "@/models/User";
import { AUTH_COOKIE_NAME, TOKEN_EXPIRATION_SECONDS, verifyToken } from "@/lib/jwt";
import mongoose from "mongoose";

export interface SafeUser {
  _id: string;
  name: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === "production";
  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax" as const,
    path: "/",
    maxAge: TOKEN_EXPIRATION_SECONDS,
  };
}

export function toSafeUser(user: IUserDocument): SafeUser {
  return {
    _id: (user._id as mongoose.Types.ObjectId).toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
  };
}

export async function getAuthenticatedUser(): Promise<IUserDocument | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

    if (!token) {
      return null;
    }

    const payload = verifyToken(token);
    if (!payload || !payload.userId || !mongoose.Types.ObjectId.isValid(payload.userId)) {
      return null;
    }

    await connectDB();
    const user = await User.findById(payload.userId).select("-password").exec();
    return user;
  } catch {
    return null;
  }
}

export async function requireAuth(): Promise<IUserDocument> {
  const user = await getAuthenticatedUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}
