import { NextResponse } from 'next/server';
import { db } from '@/lib/firebase/admin-config';

export async function GET() {
  try {
    console.log('🔍 Testing Firebase connection...');
    
    if (!db) {
      return NextResponse.json({
        success: false,
        error: 'Firebase Admin not initialized',
        db: null
      }, { status: 500 });
    }

    // Test: lire quelques e-books
    const ebooksSnapshot = await db.collection('ebooks').limit(3).get();
    const ebooks = ebooksSnapshot.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title,
      price: doc.data().priceUSD
    }));

    // Test: lire quelques formations
    const coursesSnapshot = await db.collection('videoCourses').limit(3).get();
    const courses = coursesSnapshot.docs.map(doc => ({
      id: doc.id,
      title: doc.data().title,
      price: doc.data().priceUSD
    }));

    return NextResponse.json({
      success: true,
      message: 'Firebase connected successfully!',
      stats: {
        ebooks: ebooks.length,
        courses: courses.length
      },
      data: {
        ebooks,
        courses
      }
    });
  } catch (error: any) {
    console.error('❌ Firebase test error:', error);
    return NextResponse.json({
      success: false,
      error: error.message,
      stack: error.stack
    }, { status: 500 });
  }
}
