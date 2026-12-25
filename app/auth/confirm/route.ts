import { NextResponse, type NextRequest } from 'next/server';
import { sessionClient } from '@/lib/server/supabase';

// The sign-in link from the email lands here with a token hash. Verifying it needs nothing from the browser that asked
// for the link, so it works when a phone opens the link from its mail app. The magic-link email template points here
// (supabase/templates/magic_link.html; set the same template in the production project).
export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const tokenHash = url.searchParams.get('token_hash');
  if (tokenHash) {
    const { error } = await (await sessionClient()).auth.verifyOtp({ token_hash: tokenHash, type: 'email' });
    if (!error) return NextResponse.redirect(new URL('/dashboard', url.origin));
  }
  return NextResponse.redirect(new URL('/sign-in?link=expired', url.origin));
}
