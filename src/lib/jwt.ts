import jwt from "jsonwebtoken";

export const AUTH_COOKIE_NAME = "auth_token";
export const TOKEN_EXPIRATION_SECONDS = 7 * 24 * 60 * 60; // 7 days

export interface AuthJwtPayload {
  userId: string;
  email: string;
  iat?: number;
  exp?: number;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET must be configured in environment variables");
    }
    return "default_development_fallback_secret_32_characters_minimum";
  }
  return secret;
}

export function signToken(payload: { userId: string; email: string }): string {
  const secret = getJwtSecret();
  return jwt.sign(payload, secret, {
    expiresIn: TOKEN_EXPIRATION_SECONDS,
  });
}

export function verifyToken(token: string): AuthJwtPayload | null {
  try {
    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret) as unknown;

    if (
      decoded &&
      typeof decoded === "object" &&
      "userId" in decoded &&
      typeof (decoded as AuthJwtPayload).userId === "string" &&
      "email" in decoded &&
      typeof (decoded as AuthJwtPayload).email === "string"
    ) {
      return decoded as AuthJwtPayload;
    }

    return null;
  } catch {
    return null;
  }
}
