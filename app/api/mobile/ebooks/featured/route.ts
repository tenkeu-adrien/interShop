import { NextRequest, NextResponse } from 'next/server';
import { getFeaturedEbooks } from '@/lib/firebase/ebooks';

/**
 * GET /api/mobile/ebooks/featured
 * Récupérer les e-books en vedette
 */
export async function GET(request: NextRequest) {
  try {
    console.log('⭐ [API Ebooks] GET /api/mobile/ebooks/featured - Start');

    const ebooks = await getFeaturedEbooks();

    return NextResponse.json({
      success: true,
      ebooks,
      total: ebooks.length,
    });
  } catch (error) {
    console.error('❌ [API Ebooks Featured] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch featured ebooks' },
      { status: 500 }
    );
  }
}
