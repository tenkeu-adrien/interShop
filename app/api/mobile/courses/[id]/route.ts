import { NextRequest, NextResponse } from 'next/server';
import { getCourseById, updateCourse, deleteCourse } from '@/lib/firebase/courses-admin';

/**
 * GET /api/mobile/courses/[id]
 * Récupérer une formation par ID
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`🎓 [API Courses] GET /api/mobile/courses/${params.id} - Start`);

    const course = await getCourseById(params.id);

    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Course not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      course,
    });
  } catch (error) {
    console.error('❌ [API Courses] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch course' },
      { status: 500 }
    );
  }
}

/**
 * PUT /api/mobile/courses/[id]
 * Mettre à jour une formation (fournisseur uniquement)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`🎓 [API Courses] PUT /api/mobile/courses/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    const updates = await request.json();

    // Vérifier que la formation existe
    const course = await getCourseById(params.id);
    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Course not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (course.fournisseurId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await updateCourse(params.id, updates);

    return NextResponse.json({
      success: true,
      message: 'Course updated successfully',
    });
  } catch (error) {
    console.error('❌ [API Courses] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update course' },
      { status: 500 }
    );
  }
}

/**
 * DELETE /api/mobile/courses/[id]
 * Supprimer une formation (fournisseur uniquement)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`🎓 [API Courses] DELETE /api/mobile/courses/${params.id} - Start`);

    // Vérifier l'authentification
    const user = auth.currentUser;
    if (!user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Vérifier que la formation existe
    const course = await getCourseById(params.id);
    if (!course) {
      return NextResponse.json(
        { success: false, error: 'Course not found' },
        { status: 404 }
      );
    }

    // Vérifier que l'utilisateur est le propriétaire
    if (course.fournisseurId !== user.uid) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 403 }
      );
    }

    await deleteCourse(params.id);

    return NextResponse.json({
      success: true,
      message: 'Course deleted successfully',
    });
  } catch (error) {
    console.error('❌ [API Courses] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete course' },
      { status: 500 }
    );
  }
}
