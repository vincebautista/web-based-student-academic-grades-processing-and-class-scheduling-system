import { SignJWT, jwtVerify, type JWTVerifyResult } from "jose";
import type { JWTPayload } from "@/types/auth";

const secret = new TextEncoder().encode(
  process.env.JWT_SECRET ?? (() => { throw new Error("JWT_SECRET is not set"); })()
);

const ACCESS_EXPIRES  = process.env.JWT_ACCESS_EXPIRES  ?? "15m";
const REFRESH_EXPIRES = process.env.JWT_REFRESH_EXPIRES ?? "7d";

export async function signAccessToken(payload: JWTPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(ACCESS_EXPIRES)
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<JWTPayload> {
  const { payload }: JWTVerifyResult = await jwtVerify(token, secret);
  return payload as unknown as JWTPayload;
}

export async function signRefreshToken(sub: string): Promise<string> {
  return new SignJWT({ sub })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(REFRESH_EXPIRES)
    .sign(secret);
}

export async function verifyRefreshToken(token: string): Promise<{ sub: string }> {
  const { payload }: JWTVerifyResult = await jwtVerify(token, secret);
  return { sub: payload.sub as string };
}