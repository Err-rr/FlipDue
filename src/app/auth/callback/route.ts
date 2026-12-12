import { NextResponse, type NextRequest } from "next/server";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Google sends people back here after they sign in. We swap the one-time
 * code for a session (saved in cookies) and continue to the clock.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await getServerSupabase();
    const result = await supabase?.auth.exchangeCodeForSession(code);
    if (result && !result.error) {
      return NextResponse.redirect(new URL("/clock", origin));
    }
  }

  return NextResponse.redirect(new URL("/login?error=signin", origin));
}
