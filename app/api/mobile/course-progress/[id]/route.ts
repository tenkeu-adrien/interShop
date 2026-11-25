import { NextRequest, NextResponse } from 'next/server';
import {
  getProgressById,
  updateCourseProgress,
  markLessonAsComplete,
  updateCurrentLesson,
  recordQuizScore,
  incrementWatchTime,
} from '@/lib/firebase/courseProgress';
import { auth } from '@/lib/firebase/config';

/**
 * GET /api/mobile/course-progress/[id]
 * Récupérer une progression par ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📊 [API Course Progress] GET /api/mobile/course-progress/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const progress = await getProgressById(params.id);

    if (!progress) {
      return NextResponse.json(
        { success: false, error: 'Progress not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (progress.clientId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    return NextResponse.json({
      success: true,
      progress,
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
 * PUT /api/mobile/course-progress/[id]
 * Mettre à jour une progression
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📊 [API Course Progress] PUT /api/mobile/course-progress/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const action = body.action; // 'update' | 'complete-lesson' | 'update-current' | 'quiz' | 'watch-time'

    // Vérifier que la progression existe et appartient à l'utilisateur
    const progress = await getProgressById(params.id);
    if (!progress) {
      return NextResponse.json(
        { success: false, error: 'Progress not found' },
        { status: 404 }
      );
    }

    if (progress.clientId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    // Actions spécifiques
    switch (action) {
      case 'complete-lesson':
        if (!body.lessonId) {
          return NextResponse.json(
            { success: false, error: 'Missing lessonId' },
            { status: 400 }
          );
        }
        await markLessonAsComplete(params.id, body.lessonId);
        break;

      case 'update-current':
        if (!body.lessonId) {
          return NextResponse.json(
            { success: false, error: 'Missing lessonId' },
            { status: 400 }
          );
        }
        await updateCurrentLesson(params.id, body.lessonId);
        break;

      case 'quiz':
        if (!body.quizId || body.score === undefined || body.passed === undefined) {
          return NextResponse.json(
            { success: false, error: 'Missing quiz data' },
            { status: 400 }
          );
        }
        await recordQuizScore(params.id, body.quizId, body.score, body.passed);
        break;

      case 'watch-time':
        if (!body.minutes) {
          return NextResponse.json(
            { success: false, error: 'Missing minutes' },
            { status: 400 }
          );
        }
        await incrementWatchTime(params.id, body.minutes);
        break;

      case 'update':
      default:
        await updateCourseProgress(params.id, body.updates || {});
        break;
    }

    return NextResponse.json({
      success: true,
      message: 'Progress updated successfully',
    });
  } catch (error) {
    console.error('❌ [API Course Progress] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update progress' },
      { status: 500 }
    );
  }
}
