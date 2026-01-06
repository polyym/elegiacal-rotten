import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import nodemailer from 'nodemailer';

interface ContactFormData {
  name: string;
  email: string;
  message: string;
}

interface ApiResponse {
  success: boolean;
  error?: string;
}

// More robust email regex that prevents common invalid patterns
const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254; // RFC 5321 maximum email length
const MAX_MESSAGE_LENGTH = 5000;
const MAX_REQUEST_SIZE = 10000; // 10KB max request body

// Rate limiting configuration
const RATE_LIMIT_WINDOW_MS = 60 * 1000; // 1 minute
const MAX_REQUESTS_PER_WINDOW = 5;
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

/**
 * Gets client IP from request headers.
 */
function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0]?.trim() ?? 'unknown';
  }
  return request.headers.get('x-real-ip') ?? 'unknown';
}

/**
 * Checks if the client has exceeded rate limits.
 * Returns true if rate limited, false otherwise.
 */
function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const clientData = rateLimitMap.get(clientIp);

  // Clean up expired entries periodically
  if (rateLimitMap.size > 1000) {
    for (const [ip, data] of rateLimitMap.entries()) {
      if (now > data.resetTime) {
        rateLimitMap.delete(ip);
      }
    }
  }

  if (!clientData || now > clientData.resetTime) {
    rateLimitMap.set(clientIp, {
      count: 1,
      resetTime: now + RATE_LIMIT_WINDOW_MS,
    });
    return false;
  }

  if (clientData.count >= MAX_REQUESTS_PER_WINDOW) {
    return true;
  }

  clientData.count += 1;
  return false;
}

/**
 * Escapes HTML special characters to prevent XSS in email content.
 */
function escapeHtml(text: string): string {
  const htmlEscapes: Record<string, string> = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  };
  return text.replace(/[&<>"']/g, (char) => htmlEscapes[char] ?? char);
}

/**
 * Validates the contact form data.
 */
function validateFormData(
  data: unknown
): { valid: true; data: ContactFormData } | { valid: false; error: string } {
  if (typeof data !== 'object' || data === null) {
    return { valid: false, error: 'Invalid request body' };
  }

  const { name, email, message } = data as Record<string, unknown>;

  if (typeof name !== 'string' || !name.trim()) {
    return { valid: false, error: 'Name is required' };
  }

  if (name.length > MAX_NAME_LENGTH) {
    return {
      valid: false,
      error: `Name must be under ${MAX_NAME_LENGTH} characters`,
    };
  }

  if (typeof email !== 'string' || !EMAIL_REGEX.test(email)) {
    return { valid: false, error: 'Valid email is required' };
  }

  if (email.length > MAX_EMAIL_LENGTH) {
    return {
      valid: false,
      error: `Email must be under ${MAX_EMAIL_LENGTH} characters`,
    };
  }

  if (typeof message !== 'string' || !message.trim()) {
    return { valid: false, error: 'Message is required' };
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return {
      valid: false,
      error: `Message must be under ${MAX_MESSAGE_LENGTH} characters`,
    };
  }

  return {
    valid: true,
    data: { name: name.trim(), email: email.trim(), message: message.trim() },
  };
}

export async function POST(
  request: NextRequest
): Promise<NextResponse<ApiResponse>> {
  // Rate limiting check
  const clientIp = getClientIp(request);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { success: false, error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  // Request size validation
  const contentLength = request.headers.get('content-length');
  if (contentLength && parseInt(contentLength, 10) > MAX_REQUEST_SIZE) {
    return NextResponse.json(
      { success: false, error: 'Request body too large' },
      { status: 413 }
    );
  }

  // CSRF protection - verify request origin
  const origin = request.headers.get('origin');
  const host = request.headers.get('host');
  if (origin && host && !origin.includes(host)) {
    return NextResponse.json(
      { success: false, error: 'Invalid request origin' },
      { status: 403 }
    );
  }

  // Parse JSON with error handling
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid JSON in request body' },
      { status: 400 }
    );
  }

  const validation = validateFormData(body);

  if (!validation.valid) {
    return NextResponse.json(
      { success: false, error: validation.error },
      { status: 400 }
    );
  }

  const { name, email, message } = validation.data;

  try {
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: {
        user: 'elegiacally.rotten@gmail.com',
        pass: 'gaye hjgm vvlf cmlq',
      },
    });

    const mailOptions = {
      from: '"Contact Form" <elegiacally.rotten@gmail.com>',
      replyTo: email,
      to: 'elegiacally.rotten@gmail.com',
      subject: `Message from ${escapeHtml(name)}`,
      html: `
        <h3>Contact Form Submission</h3>
        <ul>
          <li><strong>Name:</strong> ${escapeHtml(name)}</li>
          <li><strong>Email:</strong> ${escapeHtml(email)}</li>
          <li><strong>Message:</strong> ${escapeHtml(message)}</li>
        </ul>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { success: false, error: 'Error sending email' },
      { status: 500 }
    );
  }
}
