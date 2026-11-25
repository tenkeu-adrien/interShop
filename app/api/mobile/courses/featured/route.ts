import { NextRequest, NextResponse } from 'next/server';
import { getFeaturedCourses } from '@/lib/firebase/courses';

/**
 * GET /api/mobile/courses/featured
 * Récupérer les formations en vedette
 */
export async function GET(request: NextRequest) {
  try {
    console.log('⭐ [API Courses] GET /api/mobile/courses/featured - Start');

    const courses = await getFeaturedCourses();

    return NextResponse.json({
      success: true,
      courses,
      total: courses.length,
    });
  } catch (error) {
    console.error('❌ [API Courses Featured] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch featured courses' },
      { status: 500 }
    );
  }
}
