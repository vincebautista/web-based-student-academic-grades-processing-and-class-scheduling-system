import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createClient } from "@supabase/supabase-js";
import { signAccessToken, signRefreshToken } from "@/lib/jwt";
import {
    COOKIE_ACCESS,
    COOKIE_REFRESH,
    accessCookieOptions,
    refreshCookieOptions,
} from "@/lib/cookies";
import type { LoginRequestBody, LoginResponse, UserRole } from "@/types/auth";

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest): Promise<NextResponse> {
    let body: LoginRequestBody;
    try {
        body = await req.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid request body." },
            { status: 400 }
        );
    }

    const { email, password } = body;

    if (
        !email || typeof email !== "string" ||
        !password || typeof password !== "string"
    ) {
        return NextResponse.json(
            { error: "Email and password are required." },
            { status: 400 }
        );
    }

    const { data: profile, error: dbError } = await supabase
        .from("profiles")
        .select(`
            id,
            email,
            first_name,
            last_name,
            password_hash,
            is_active,
            role_id,
            roles:role_id ( name )
        `)
        .eq("email", email.toLowerCase().trim())
        .single();

    if (dbError || !profile) {
        return NextResponse.json(
            { error: dbError.message },
            { status: 401 }
        );
    }

    if (!profile.is_active) {
        return NextResponse.json(
            { error: "Account is deactivated. Contact your administrator." },
            { status: 403 }
        );
    }

    const passwordMatch = await bcrypt.compare(password, profile.password_hash);
    if (!passwordMatch) {
        return NextResponse.json(
            { error: "Invalid email or password." },
            { status: 401 }
        );
    }

    const roleName = (profile.roles as { name: string } | null)?.name as UserRole;

    const [accessToken, refreshToken] = await Promise.all([
        signAccessToken({
            sub: profile.id,
            email: profile.email,
            role: roleName,
        }),
        signRefreshToken(profile.id),
    ]);

    const { error: updateError } = await supabase
        .from("profiles")
        .update({ refresh_token: refreshToken, updated_at: new Date().toISOString() })
        .eq("id", profile.id);

    if (updateError) {
        console.error("[login] Failed to persist refresh token:", updateError);
        return NextResponse.json(
            { error: "Authentication failed. Please try again." },
            { status: 500 }
        );
    }

    const responseBody: LoginResponse = {
        accessToken,
        user: {
            id: profile.id,
            email: profile.email,
            firstName: profile.first_name,
            lastName: profile.last_name,
            role: roleName,
        },
    };

    const response = NextResponse.json(responseBody, { status: 200 });

    response.cookies.set(COOKIE_ACCESS, accessToken, accessCookieOptions);
    response.cookies.set(COOKIE_REFRESH, refreshToken, refreshCookieOptions);

    return response;
}