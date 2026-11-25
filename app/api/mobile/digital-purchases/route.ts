import { NextRequest, NextResponse } from 'next/server';
import {
  getClientPurchases,
  getClientEbookPurchases,
  getClientCoursePurchases,
  createPurchase,
} from '@/lib/firebase/digitalPurchases';
import { auth } from '@/lib/firebase/config';

/**
 * GET /api/mobile/digital-purchases
 * Récupérer les achats numériques d'un client
 */
export async function GET(request: NextRequest) {
  try {
    console.log('💳 [API Digital Purchases] GET /api/mobile/digital-purchases - Start');

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const type = searchParams.get('type'); // 'ebook' | 'course' | 'all'

    let purchases;

    if (type === 'ebook') {
      purchases = await getClientEbookPurchases(user.uid);
    } else if (type === 'video-course') {
      purchases = await getClientCoursePurchases(user.uid);
    } else {
      purchases = await getClientPurchases(user.uid);
    }

    return NextResponse.json({
      success: true,
      purchases,
      total: purchases.length,
    });
  } catch (error) {
    console.error('❌ [API Digital Purchases] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch purchases' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/mobile/digital-purchases
 * Créer un nouvel achat (après paiement)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('💳 [API Digital Purchases] POST /api/mobile/digital-purchases - Start');

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();

    // Validation
    if (!body.productId || !body.productType || !body.pricePaid) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Créer l'achat
    const purchaseId = await createPurchase({
      clientId: user.uid,
      fournisseurId: body.fournisseurId,
      productId: body.productId,
      productType: body.productType,
      productTitle: body.productTitle,
      pricePaid: body.pricePaid,
      currency: body.currency || 'USD',
      paymentMethod: body.paymentMethod,
      paymentStatus: 'pending',
      transactionId: body.transactionId,
      accessGranted: false,
      downloadCount: 0,
      maxDownloads: body.maxDownloads || undefined,
      accessExpiresAt: body.accessExpiresAt || undefined,
    });

    return NextResponse.json({
      success: true,
      purchaseId,
      message: 'Purchase created successfully',
    });
  } catch (error) {
    console.error('❌ [API Digital Purchases] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create purchase' },
      { status: 500 }
    );
  }
}
