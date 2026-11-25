import { NextRequest, NextResponse } from 'next/server';
import { getEbooks, searchEbooks, createEbook } from '@/lib/firebase/ebooks-admin';

/**
 * GET /api/mobile/ebooks
 * Récupérer la liste des e-books (avec recherche et filtres)
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📚 [API Ebooks] GET /api/mobile/ebooks - Start');

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const language = searchParams.get('language') || '';
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const limitCount = parseInt(searchParams.get('limit') || '20');

    // Si recherche ou filtres, utiliser searchEbooks
    if (search || category || language || minPrice || maxPrice) {
      console.log('🔍 [API Ebooks] Search with filters');
      
      const filters: any = {};
      if (category) filters.category = category;
      if (language) filters.language = language;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);

      const ebooks = await searchEbooks(search, filters);

      return NextResponse.json({
        success: true,
        ebooks: ebooks.slice(0, limitCount),
        total: ebooks.length,
        hasMore: ebooks.length > limitCount,
      });
    }

    // Sinon, récupérer tous les e-books
    console.log('📋 [API Ebooks] Fetching all ebooks');
    const { ebooks, lastDoc } = await getEbooks(limitCount);

    return NextResponse.json({
      success: true,
      ebooks,
      total: ebooks.length,
      hasMore: lastDoc !== null,
      lastDocId: lastDoc?.id || null,
    });
  } catch (error) {
    console.error('❌ [API Ebooks] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch ebooks' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/mobile/ebooks
 * Créer un nouvel e-book (fournisseur uniquement)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('📚 [API Ebooks] POST /api/mobile/ebooks - Start');

    const body = await request.json();

    // ✅ VALIDATION STRICTE
    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid title' },
        { status: 400 }
      );
    }

    if (!body.author || typeof body.author !== 'string' || body.author.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid author' },
        { status: 400 }
      );
    }

    if (!body.fournisseurId || typeof body.fournisseurId !== 'string') {
      return NextResponse.json(
        { success: false, error: 'Invalid fournisseur ID' },
        { status: 400 }
      );
    }

    if (typeof body.priceUSD !== 'number' || body.priceUSD < 0 || body.priceUSD > 10000) {
      return NextResponse.json(
        { success: false, error: 'Invalid price (must be between 0 and 10000)' },
        { status: 400 }
      );
    }

    if (!body.description || typeof body.description !== 'string' || body.description.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid description' },
        { status: 400 }
      );
    }

    if (!Array.isArray(body.category) || body.category.length === 0) {
      return NextResponse.json(
        { success: false, error: 'At least one category is required' },
        { status: 400 }
      );
    }

    // ✅ VÉRIFIER QUE L'UTILISATEUR EST BIEN FOURNISSEUR
    // Note: Dans une vraie app, on vérifierait le token JWT ou la session
    // Pour l'instant, on fait confiance au fournisseurId envoyé

    const ebook = await createEbook(body);

    console.log('✅ [API Ebooks] E-book created successfully:', ebook.id);

    return NextResponse.json({
      success: true,
      ebook,
    });
  } catch (error: any) {
    console.error('❌ [API Ebooks] Error creating ebook:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create ebook' },
      { status: 500 }
    );
  }
}
