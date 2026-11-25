import { NextRequest, NextResponse } from 'next/server';
import { getPurchaseById, updatePurchase, incrementDownloadCount } from '@/lib/firebase/digitalPurchases';
import { auth } from '@/lib/firebase/config';

/**
 * GET /api/mobile/digital-purchases/[id]
 * Récupérer un achat par ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`💳 [API Digital Purchases] GET /api/mobile/digital-purchases/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const purchase = await getPurchaseById(params.id);

    if (!purchase) {
      return NextResponse.json(
        { success: false, error: 'Purchase not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (purchase.clientId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      purchase,
    });
  } catch (error) {
    console.error('❌ [API Digital Purchases] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch purchase' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/mobile/digital-purchases/[id]
 * Mettre à jour un achat
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`💳 [API Digital Purchases] PUT /api/mobile/digital-purchases/${params.id} - Start`);

    const updates = await request.json();

    await updatePurchase(params.id, updates);

    return NextResponse.json({
      success: true,
      message: 'Purchase updated successfully',
    });
  } catch (error) {
    console.error('❌ [API Digital Purchases] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update purchase' },
      { status: 500 }
    );
  }
}
