import { NextRequest, NextResponse } from 'next/server';
import { getCourses, searchCourses, createCourse } from '@/lib/firebase/courses-admin';

/**
 * GET /api/mobile/courses
 * Récupérer la liste des formations (avec recherche et filtres)
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🎓 [API Courses] GET /api/mobile/courses - Start');

    const searchParams = request.nextUrl.searchParams;
    const search = searchParams.get('search') || '';
    const category = searchParams.get('category') || '';
    const level = searchParams.get('level') || '';
    const language = searchParams.get('language') || '';
    const minPrice = searchParams.get('minPrice');
    const maxPrice = searchParams.get('maxPrice');
    const limitCount = parseInt(searchParams.get('limit') || '20');

    // Si recherche ou filtres, utiliser searchCourses
    if (search || category || level || language || minPrice || maxPrice) {
      console.log('🔍 [API Courses] Search with filters');
      
      const filters: any = {};
      if (category) filters.category = category;
      if (level) filters.level = level;
      if (language) filters.language = language;
      if (minPrice) filters.minPrice = parseFloat(minPrice);
      if (maxPrice) filters.maxPrice = parseFloat(maxPrice);

      const courses = await searchCourses(search, filters);

      return NextResponse.json({
        success: true,
        courses: courses.slice(0, limitCount),
        total: courses.length,
        hasMore: courses.length > limitCount,
      });
    }

    // Sinon, récupérer toutes les formations
    console.log('📋 [API Courses] Fetching all courses');
    const { courses, lastDoc } = await getCourses(limitCount);

    return NextResponse.json({
      success: true,
      courses,
      total: courses.length,
      hasMore: lastDoc !== null,
      lastDocId: lastDoc?.id || null,
    });
  } catch (error) {
    console.error('❌ [API Courses] Error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

/**
 * POST /api/mobile/courses
 * Créer une nouvelle formation (fournisseur uniquement)
 */
export async function POST(request: NextRequest) {
  try {
    console.log('🎓 [API Courses] POST /api/mobile/courses - Start');

    const body = await request.json();

    // ✅ VALIDATION STRICTE
    if (!body.title || typeof body.title !== 'string' || body.title.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid title' },
        { status: 400 }
      );
    }

    if (!body.instructor || typeof body.instructor !== 'string' || body.instructor.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: 'Invalid instructor' },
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

    if (!body.level || !['all-levels', 'beginner', 'intermediate', 'advanced'].includes(body.level)) {
      return NextResponse.json(
        { success: false, error: 'Invalid level' },
        { status: 400 }
      );
    }

    // ✅ VÉRIFIER QUE L'UTILISATEUR EST BIEN FOURNISSEUR
    // Note: Dans une vraie app, on vérifierait le token JWT ou la session

    const course = await createCourse(body);

    console.log('✅ [API Courses] Course created successfully:', course.id);

    return NextResponse.json({
      success: true,
      course,
    });
  } catch (error: any) {
    console.error('❌ [API Courses] Error creating course:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to create course' },
      { status: 500 }
    );
  }
}
