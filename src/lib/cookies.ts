import { type ResponseCookie } from "next/dist/compiled/@edge-runtime/cookies";

export const COOKIE_ACCESS  = "st_access";
export const COOKIE_REFRESH = "st_refresh";

const IS_PROD = process.env.NODE_ENV === "production";

export const accessCookieOptions: Partial<ResponseCookie> = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/",
  maxAge: 15 * 60,
};

export const refreshCookieOptions: Partial<ResponseCookie> = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/api/auth",
  maxAge: 7 * 24 * 60 * 60,
};

export const expiredCookieOptions: Partial<ResponseCookie> = {
  httpOnly: true,
  secure: IS_PROD,
  sameSite: "lax",
  path: "/",
  maxAge: 0,
};