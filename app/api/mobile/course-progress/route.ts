import { NextRequest, NextResponse } from 'next/server';
import {
  getCourseProgress,
  getClientProgressList,
  createCourseProgress,
  updateCourseProgress,
  getClientProgressStats,
} from '@/lib/firebase/courseProgress';
import { auth } from '@/lib/firebase/config';

/**
 * GET /api/mobile/course-progress
 * Récupérer la progression d'un client
 * Query params: courseId (optionnel) - si fourni, retourne la progression pour ce cours
 */
export async function GET(request: NextRequest) {
  try {
    console.log('📊 [API Course Progress] GET /api/mobile/course-progress - Start');

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const courseId = searchParams.get('courseId');
    const stats = searchParams.get('stats') === 'true';

    // Retourner les statistiques
    if (stats) {
      const statistics = await getClientProgressStats(user.uid);
      return NextResponse.json({
        success: true,
        stats: statistics,
      });
    }

    // Retourner la progression d'un cours spécifique
    if (courseId) {
      const progress = await getCourseProgress(user.uid, courseId);
      return NextResponse.json({
        success: true,
        progress,
      });
    }

    // Retourner toutes les progressions
    const progressList = await getClientProgressList(user.uid);

    return NextResponse.json({
      success: true,
      progressList,
      total: progressList.length,
    });
  } catch (error) {
    console.error('❌ [API Course Progress] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch progress' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/mobile/course-progress
 * Créer une nouvelle progression (au premier accès à une formation)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('📊 [API Course Progress] POST /api/mobile/course-progress - Start');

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
    if (!body.courseId || !body.purchaseId) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Vérifier si une progression existe déjà
    const existingProgress = await getCourseProgress(user.uid, body.courseId);
    if (existingProgress) {
      return NextResponse.json({
        success: true,
        progressId: existingProgress.id,
        message: 'Progress already exists',
      });
    }

    // Créer une nouvelle progression
    const progressId = await createCourseProgress({
      clientId: user.uid,
      courseId: body.courseId,
      purchaseId: body.purchaseId,
      completedLessons: [],
      currentLessonId: undefined,
      progressPercentage: 0,
      quizScores: [],
      certificateIssued: false,
      certificateUrl: undefined,
      certificateIssuedAt: undefined,
      totalWatchTime: 0,
    });

    return NextResponse.json({
      success: true,
      progressId,
      message: 'Progress created successfully',
    });
  } catch (error) {
    console.error('❌ [API Course Progress] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create progress' },
      { status: 500 }
    );
  }
}
