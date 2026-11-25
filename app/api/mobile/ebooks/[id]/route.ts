import { NextRequest, NextResponse } from 'next/server';
import { getEbookById, updateEbook, deleteEbook } from '@/lib/firebase/ebooks-admin';

/**
 * GET /api/mobile/ebooks/[id]
 * Récupérer un e-book par ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📚 [API Ebooks] GET /api/mobile/ebooks/${params.id} - Start`);

    const ebook = await getEbookById(params.id);

    if (!ebook) {
      return NextResponse.json(
        { success: false, error: 'Ebook not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      ebook,
    });
  } catch (error) {
    console.error('❌ [API Ebooks] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch ebook' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/mobile/ebooks/[id]
 * Mettre à jour un e-book (fournisseur uniquement)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📚 [API Ebooks] PUT /api/mobile/ebooks/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const updates = await request.json();

    // Vérifier que l'e-book existe
    const ebook = await getEbookById(params.id);
    if (!ebook) {
      return NextResponse.json(
        { success: false, error: 'Ebook not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (ebook.fournisseurId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await updateEbook(params.id, updates);

    return NextResponse.json({
      success: true,
      message: 'Ebook updated successfully',
    });
  } catch (error) {
    console.error('❌ [API Ebooks] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update ebook' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/mobile/ebooks/[id]
 * Supprimer un e-book (fournisseur uniquement)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📚 [API Ebooks] DELETE /api/mobile/ebooks/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Vérifier que l'e-book existe
    const ebook = await getEbookById(params.id);
    if (!ebook) {
      return NextResponse.json(
        { success: false, error: 'Ebook not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (ebook.fournisseurId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await deleteEbook(params.id);

    return NextResponse.json({
      success: true,
      message: 'Ebook deleted successfully',
    });
  } catch (error) {
    console.error('❌ [API Ebooks] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete ebook' },
      { status: 500 }
    );
  }
}
