
import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { verifyAccessToken } from "@/lib/jwt";
import {
    COOKIE_ACCESS,
    COOKIE_REFRESH,
    expiredCookieOptions,
} from "@/lib/cookies";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

function extractToken(req: NextRequest): string | null {
    const cookie = req.cookies.get(COOKIE_ACCESS)?.value;
    if (cookie) return cookie;

    const authHeader = req.headers.get("authorization") ?? "";
    if (authHeader.startsWith("Bearer ")) return authHeader.slice(7);

    return null;
}

export async function POST(req: NextRequest): Promise<NextResponse> {
    const clearCookiesResponse = (): NextResponse => {
        const res = NextResponse.json({ message: "Logged out." }, { status: 200 });
        res.cookies.set(COOKIE_ACCESS, "", { ...expiredCookieOptions, path: "/" });
        res.cookies.set(COOKIE_REFRESH, "", { ...expiredCookieOptions, path: "/api/auth" });
        return res;
    };

    const rawToken = extractToken(req);

    if (!rawToken) {
        return clearCookiesResponse();
    }

    try {
        const payload = await verifyAccessToken(rawToken);

        const { error } = await supabase
            .from("profiles")
            .update({
                refresh_token: null,
                updated_at: new Date().toISOString(),
            })
            .eq("id", payload.sub);

        if (error) {
            console.error("[logout] DB refresh token clear failed:", error);
        }
    } catch (err) {
        console.warn("[logout] Could not verify token during logout:", err);
    }

    return clearCookiesResponse();
}