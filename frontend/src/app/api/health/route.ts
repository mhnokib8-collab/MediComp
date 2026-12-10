import { NextRequest, NextResponse } from 'next/server';
import {
  checkApiRateLimit,
  methodNotAllowedResponse,
  rateLimitedResponse,
} from '@/lib/apiHelpers';
import { isSupabaseConfigured } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const rateLimit = checkApiRateLimit(request, { maxRequests: 60, windowMs: 60_000 });
  if (!rateLimit.allowed) {
    return rateLimitedResponse(rateLimit.retryAfterSeconds);
  }

  return NextResponse.json(
    {
      status: 'ok',
      service: 'medicompare-bd',
      dataMode: isSupabaseConfigured ? 'supabase' : 'sqlite_local_fallback',
      timestamp: new Date().toISOString(),
    },
    {
      status: 200,
      headers: {
        'Cache-Control': 'no-store',
        'X-RateLimit-Remaining': String(rateLimit.remaining),
      },
    }
  );
}

export async function POST() {
  return methodNotAllowedResponse();
}

export async function PUT() {
  return methodNotAllowedResponse();
}

export async function PATCH() {
  return methodNotAllowedResponse();
}

export async function DELETE() {
  return methodNotAllowedResponse();
}
