// Services Firebase Admin pour Formations Vidéo (côté serveur)
import { db } from './admin-config';
import type { VideoCourse, CourseChapter } from '@/types';

/**
 * Récupérer toutes les formations
 */
export async function getCourses(limit: number = 20) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const coursesRef = db.collection('videoCourses');
    const snapshot = await coursesRef
      .where('isActive', '==', true)
      .limit(limit)
      .get();

    const courses: VideoCourse[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as VideoCourse));

    // Trier côté client par createdAt
    courses.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return {
      courses,
      lastDoc: snapshot.docs[snapshot.docs.length - 1] || null
    };
  } catch (error) {
    console.error('❌ Error fetching courses:', error);
    return { courses: [], lastDoc: null };
  }
}

/**
 * Rechercher des formations avec filtres
 */
export async function searchCourses(searchTerm: string, filters: any = {}) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    let query = db.collection('videoCourses').where('isActive', '==', true);

    // Filtres
    if (filters.category) {
      query = query.where('category', '==', filters.category);
    }
    if (filters.level) {
      query = query.where('level', '==', filters.level);
    }
    if (filters.language) {
      query = query.where('language', '==', filters.language);
    }
    if (filters.fournisseurId) {
      query = query.where('fournisseurId', '==', filters.fournisseurId);
    }

    const snapshot = await query.get();
    
    let courses: VideoCourse[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as VideoCourse));

    // Trier côté client par createdAt
    courses.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    // Recherche textuelle côté client
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      courses = courses.filter(course => 
        course.title.toLowerCase().includes(searchLower) ||
        course.description.toLowerCase().includes(searchLower) ||
        course.instructor.toLowerCase().includes(searchLower)
      );
    }

    // Filtres de prix côté client
    if (filters.minPrice !== undefined) {
      courses = courses.filter(course => course.priceUSD >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      courses = courses.filter(course => course.priceUSD <= filters.maxPrice);
    }

    return courses;
  } catch (error) {
    console.error('❌ Error searching courses:', error);
    return [];
  }
}

/**
 * Récupérer une formation par ID
 */
export async function getCourseById(id: string): Promise<VideoCourse | null> {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const doc = await db.collection('videoCourses').doc(id).get();
    
    if (!doc.exists) {
      return null;
    }

    return {
      id: doc.id,
      ...doc.data()
    } as VideoCourse;
  } catch (error) {
    console.error('❌ Error fetching course:', error);
    return null;
  }
}

/**
 * Récupérer les chapitres d'une formation
 */
export async function getCourseChapters(courseId: string): Promise<CourseChapter[]> {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const snapshot = await db.collection('courseChapters')
      .where('courseId', '==', courseId)
      .get();

    const chapters = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as CourseChapter));

    // Trier côté client par order
    chapters.sort((a, b) => a.order - b.order);

    return chapters;
  } catch (error) {
    console.error('❌ Error fetching chapters:', error);
    return [];
  }
}

/**
 * Créer une nouvelle formation
 */
export async function createCourse(courseData: Omit<VideoCourse, 'id' | 'createdAt' | 'updatedAt'>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    // ✅ VALIDATION DES DONNÉES
    if (!courseData.title || courseData.title.trim().length === 0) {
      throw new Error('Title is required');
    }
    if (!courseData.instructor || courseData.instructor.trim().length === 0) {
      throw new Error('Instructor is required');
    }
    if (!courseData.fournisseurId || courseData.fournisseurId.trim().length === 0) {
      throw new Error('Fournisseur ID is required');
    }
    if (courseData.priceUSD < 0 || courseData.priceUSD > 10000) {
      throw new Error('Invalid price');
    }
    if (courseData.totalLessons && (courseData.totalLessons < 1 || courseData.totalLessons > 1000)) {
      throw new Error('Invalid lesson count');
    }
    
    // ✅ SANITIZATION - Nettoyer les chaînes de caractères
    const sanitizedData = {
      ...courseData,
      title: courseData.title.trim().substring(0, 200),
      subtitle: courseData.subtitle?.trim().substring(0, 300) || '',
      description: courseData.description.trim().substring(0, 2000),
      instructor: courseData.instructor.trim().substring(0, 100),
      fournisseurId: courseData.fournisseurId.trim(),
      fournisseurName: courseData.fournisseurName?.trim().substring(0, 100) || '',
    };
    
    const now = new Date().toISOString();
    const docRef = await db.collection('videoCourses').add({
      ...sanitizedData,
      createdAt: now,
      updatedAt: now,
      isActive: true,
      totalSales: 0,
      enrolledCount: 0,
      rating: 0,
      reviewCount: 0,
    });

    return {
      id: docRef.id,
      ...sanitizedData,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('❌ Error creating course:', error);
    throw error;
  }
}

/**
 * Mettre à jour une formation
 */
export async function updateCourse(id: string, updates: Partial<VideoCourse>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('videoCourses').doc(id).update({
      ...updates,
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error('❌ Error updating course:', error);
    throw error;
  }
}

/**
 * Supprimer une formation (soft delete)
 */
export async function deleteCourse(id: string) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('videoCourses').doc(id).update({
      isActive: false,
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error('❌ Error deleting course:', error);
    throw error;
  }
}

/**
 * Créer un chapitre pour une formation
 */
export async function createChapter(chapterData: Omit<CourseChapter, 'id'>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const docRef = await db.collection('courseChapters').add(chapterData);

    return {
      id: docRef.id,
      ...chapterData
    };
  } catch (error) {
    console.error('❌ Error creating chapter:', error);
    throw error;
  }
}

/**
 * Mettre à jour un chapitre
 */
export async function updateChapter(id: string, updates: Partial<CourseChapter>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('courseChapters').doc(id).update(updates);

    return true;
  } catch (error) {
    console.error('❌ Error updating chapter:', error);
    throw error;
  }
}

/**
 * Supprimer un chapitre
 */
export async function deleteChapter(id: string) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('courseChapters').doc(id).delete();

    return true;
  } catch (error) {
    console.error('❌ Error deleting chapter:', error);
    throw error;
  }
}
