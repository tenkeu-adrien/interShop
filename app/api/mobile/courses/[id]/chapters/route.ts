import { NextRequest, NextResponse } from 'next/server';
import { getCourseChapters } from '@/lib/firebase/courses';

/**
 * GET /api/mobile/courses/[id]/chapters
 * Récupérer les chapitres d'une formation
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    console.log(`📖 [API Courses] GET /api/mobile/courses/${params.id}/chapters - Start`);

    const chapters = await getCourseChapters(params.id);

    return NextResponse.json({
      success: true,
      chapters,
      total: chapters.length,
    });
  } catch (error) {
    console.error('❌ [API Courses Chapters] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch chapters' },
      { status: 500 }
    );
  }
}
