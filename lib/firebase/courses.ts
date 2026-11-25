import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp,
  QueryConstraint,
  QueryDocumentSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { VideoCourse, CourseChapter } from '@/types';

/**
 * Service de gestion des Formations Vidéo
 */

// Récupérer toutes les formations (avec pagination)
export const getCourses = async (
  limitCount: number = 20,
  lastDoc?: QueryDocumentSnapshot
): Promise<{ courses: VideoCourse[]; lastDoc: QueryDocumentSnapshot | null }> => {
  try {
    const constraints: QueryConstraint[] = [
      where('isActive', '==', true),
      orderBy('createdAt', 'desc'),
      limit(limitCount),
    ];

    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }

    const q = query(collection(db, 'videoCourses'), ...constraints);
    const snapshot = await getDocs(q);

    const courses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as VideoCourse[];

    const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;

    return { courses, lastDoc: lastVisible };
  } catch (error) {
    console.error('Error fetching courses:', error);
    throw error;
  }
};

// Récupérer les formations par fournisseur
export const getCoursesByFournisseur = async (
  fournisseurId: string
): Promise<VideoCourse[]> => {
  try {
    const q = query(
      collection(db, 'videoCourses'),
      where('fournisseurId', '==', fournisseurId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as VideoCourse[];
  } catch (error) {
    console.error('Error fetching courses by fournisseur:', error);
    throw error;
  }
};

// Récupérer une formation par ID
export const getCourseById = async (id: string): Promise<VideoCourse | null> => {
  try {
    const docRef = doc(db, 'videoCourses', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate() || new Date(),
      updatedAt: docSnap.data().updatedAt?.toDate() || new Date(),
    } as VideoCourse;
  } catch (error) {
    console.error('Error fetching course by id:', error);
    throw error;
  }
};

// Récupérer les formations en vedette
export const getFeaturedCourses = async (): Promise<VideoCourse[]> => {
  try {
    const q = query(
      collection(db, 'videoCourses'),
      where('isActive', '==', true),
      where('isFeatured', '==', true),
      orderBy('enrolledStudents', 'desc'),
      limit(10)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as VideoCourse[];
  } catch (error) {
    console.error('Error fetching featured courses:', error);
    throw error;
  }
};

// Rechercher des formations
export const searchCourses = async (
  searchTerm: string,
  filters?: {
    category?: string;
    level?: string;
    language?: string;
    minPrice?: number;
    maxPrice?: number;
  }
): Promise<VideoCourse[]> => {
  try {
    const constraints: QueryConstraint[] = [where('isActive', '==', true)];

    if (filters?.category) {
      constraints.push(where('category', 'array-contains', filters.category));
    }

    if (filters?.level) {
      constraints.push(where('level', '==', filters.level));
    }

    if (filters?.language) {
      constraints.push(where('language', '==', filters.language));
    }

    constraints.push(orderBy('createdAt', 'desc'), limit(50));

    const q = query(collection(db, 'videoCourses'), ...constraints);
    const snapshot = await getDocs(q);

    let courses = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
    })) as VideoCourse[];

    // Filtrage par prix côté client
    if (filters?.minPrice !== undefined) {
      courses = courses.filter((course) => course.priceUSD >= filters.minPrice!);
    }

    if (filters?.maxPrice !== undefined) {
      courses = courses.filter((course) => course.priceUSD <= filters.maxPrice!);
    }

    // Recherche textuelle côté client
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      courses = courses.filter(
        (course) =>
          course.title.toLowerCase().includes(term) ||
          course.fournisseurName.toLowerCase().includes(term) ||
          course.description.toLowerCase().includes(term)
      );
    }

    return courses;
  } catch (error) {
    console.error('Error searching courses:', error);
    throw error;
  }
};

// Créer une nouvelle formation
export const createCourse = async (
  courseData: Omit<VideoCourse, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'videoCourses'), {
      ...courseData,
      createdAt: now,
      updatedAt: now,
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating course:', error);
    throw error;
  }
};

// Mettre à jour une formation
export const updateCourse = async (
  id: string,
  updates: Partial<VideoCourse>
): Promise<void> => {
  try {
    const docRef = doc(db, 'videoCourses', id);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };

    // Supprimer les champs qui ne doivent pas être mis à jour
    delete updateData.id;
    delete updateData.createdAt;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating course:', error);
    throw error;
  }
};

// Supprimer une formation
export const deleteCourse = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'videoCourses', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting course:', error);
    throw error;
  }
};

// Incrémenter le nombre d'inscriptions
export const incrementCourseEnrollments = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'videoCourses', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentEnrolled = docSnap.data().enrolledStudents || 0;
      const currentSales = docSnap.data().sales || 0;
      await updateDoc(docRef, {
        enrolledStudents: currentEnrolled + 1,
        sales: currentSales + 1,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error incrementing course enrollments:', error);
    throw error;
  }
};

// Mettre à jour la note moyenne d'une formation
export const updateCourseRating = async (
  id: string,
  newRating: number,
  isNewReview: boolean
): Promise<void> => {
  try {
    const docRef = doc(db, 'videoCourses', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentRating = docSnap.data().rating || 0;
      const currentReviewCount = docSnap.data().reviewCount || 0;

      let updatedRating: number;
      let updatedReviewCount: number;

      if (isNewReview) {
        updatedReviewCount = currentReviewCount + 1;
        updatedRating =
          (currentRating * currentReviewCount + newRating) / updatedReviewCount;
      } else {
        updatedReviewCount = currentReviewCount;
        updatedRating = newRating;
      }

      await updateDoc(docRef, {
        rating: updatedRating,
        reviewCount: updatedReviewCount,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error updating course rating:', error);
    throw error;
  }
};

// ========================================
// GESTION DES CHAPITRES
// ========================================

// Récupérer les chapitres d'une formation
export const getCourseChapters = async (
  courseId: string
): Promise<CourseChapter[]> => {
  try {
    const q = query(
      collection(db, 'courseChapters'),
      where('courseId', '==', courseId),
      orderBy('order', 'asc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as CourseChapter[];
  } catch (error) {
    console.error('Error fetching course chapters:', error);
    throw error;
  }
};

// Récupérer un chapitre par ID
export const getChapterById = async (
  id: string
): Promise<CourseChapter | null> => {
  try {
    const docRef = doc(db, 'courseChapters', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as CourseChapter;
  } catch (error) {
    console.error('Error fetching chapter by id:', error);
    throw error;
  }
};

// Créer un nouveau chapitre
export const createChapter = async (
  chapterData: Omit<CourseChapter, 'id'>
): Promise<string> => {
  try {
    const docRef = await addDoc(collection(db, 'courseChapters'), chapterData);
    return docRef.id;
  } catch (error) {
    console.error('Error creating chapter:', error);
    throw error;
  }
};

// Mettre à jour un chapitre
export const updateChapter = async (
  id: string,
  updates: Partial<CourseChapter>
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseChapters', id);
    const updateData = { ...updates };
    delete (updateData as any).id;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating chapter:', error);
    throw error;
  }
};

// Supprimer un chapitre
export const deleteChapter = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'courseChapters', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting chapter:', error);
    throw error;
  }
};
