import { NextResponse } from 'next/server';

/**
 * Public Student / Faculty Self-Registration Endpoint
 * 
 * POLICY: PERMANENTLY DISABLED (HTTP 403)
 * In accordance with institutional security requirements, students and faculty
 * cannot create accounts themselves. All user accounts must be provisioned
 * exclusively by authorized Department HODs or Administrators via bulk upload.
 */
export async function POST(req) {
  return NextResponse.json(
    {
      success: false,
      error: 'Public registration is disabled. Student and faculty accounts are provisioned exclusively by the Department HOD or Administrator.'
    },
    { status: 403 }
  );
}

export async function GET(req) {
  return NextResponse.json(
    {
      success: false,
      error: 'Public registration is disabled. Student and faculty accounts are provisioned exclusively by the Department HOD or Administrator.'
    },
    { status: 403 }
  );
}
