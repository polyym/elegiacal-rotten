import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { searchPosts } from '@/data';
import type { ContentItem } from '@/types/content';

interface SearchResponse {
  success: boolean;
  results?: ContentItem[];
  error?: string;
}

const MAX_QUERY_LENGTH = 200;
const MAX_RESULTS = 50;

/**
 * GET /api/search?q=query
 *
 * Server-side search endpoint for SEO and programmatic access.
 * Returns matching posts based on the search query.
 */
export function GET(request: NextRequest): NextResponse<SearchResponse> {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get('q');

  if (!query?.trim()) {
    return NextResponse.json(
      { success: false, error: 'Search query is required' },
      { status: 400 }
    );
  }

  if (query.length > MAX_QUERY_LENGTH) {
    return NextResponse.json(
      {
        success: false,
        error: `Query must be under ${MAX_QUERY_LENGTH} characters`,
      },
      { status: 400 }
    );
  }

  const results = searchPosts(query.trim());
  const limitedResults = results.slice(0, MAX_RESULTS);

  return NextResponse.json({
    success: true,
    results: [...limitedResults],
  });
}
