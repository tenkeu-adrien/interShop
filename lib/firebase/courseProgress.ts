import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  orderBy,
  Timestamp,
} from 'firebase/firestore';
import { db } from './config';
import { CourseProgress } from '@/types';

/**
 * Service de gestion de la progression dans les formations vidéo
 */

// Récupérer la progression d'un client pour une formation
export const getCourseProgress = async (
  clientId: string,
  courseId: string
): Promise<CourseProgress | null> => {
  try {
    const q = query(
      collection(db, 'courseProgress'),
      where('clientId', '==', clientId),
      where('courseId', '==', courseId)
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
      lastAccessedAt: doc.data().lastAccessedAt?.toDate() || new Date(),
      startedAt: doc.data().startedAt?.toDate() || new Date(),
      completedAt: doc.data().completedAt?.toDate() || undefined,
      certificateIssuedAt: doc.data().certificateIssuedAt?.toDate() || undefined,
    } as CourseProgress;
  } catch (error) {
    console.error('Error fetching course progress:', error);
    throw error;
  }
};

// Récupérer toutes les progressions d'un client
export const getClientProgressList = async (
  clientId: string
): Promise<CourseProgress[]> => {
  try {
    const q = query(
      collection(db, 'courseProgress'),
      where('clientId', '==', clientId),
      orderBy('lastAccessedAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      lastAccessedAt: doc.data().lastAccessedAt?.toDate() || new Date(),
      startedAt: doc.data().startedAt?.toDate() || new Date(),
      completedAt: doc.data().completedAt?.toDate() || undefined,
      certificateIssuedAt: doc.data().certificateIssuedAt?.toDate() || undefined,
    })) as CourseProgress[];
  } catch (error) {
    console.error('Error fetching client progress list:', error);
    throw error;
  }
};

// Récupérer la progression par ID
export const getProgressById = async (
  id: string
): Promise<CourseProgress | null> => {
  try {
    const docRef = doc(db, 'courseProgress', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      lastAccessedAt: docSnap.data().lastAccessedAt?.toDate() || new Date(),
      startedAt: docSnap.data().startedAt?.toDate() || new Date(),
      completedAt: docSnap.data().completedAt?.toDate() || undefined,
      certificateIssuedAt: docSnap.data().certificateIssuedAt?.toDate() || undefined,
    } as CourseProgress;
  } catch (error) {
    console.error('Error fetching progress by id:', error);
    throw error;
  }
};

// Créer une nouvelle progression (au premier accès à une formation)
export const createCourseProgress = async (
  progressData: Omit<
    CourseProgress,
    'id' | 'lastAccessedAt' | 'startedAt' | 'completedAt'
  >
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'courseProgress'), {
      ...progressData,
      startedAt: now,
      lastAccessedAt: now,
      completedAt: null,
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating course progress:', error);
    throw error;
  }
};

// Mettre à jour la progression
export const updateCourseProgress = async (
  id: string,
  updates: Partial<CourseProgress>
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', id);
    const updateData: any = {
      ...updates,
      lastAccessedAt: Timestamp.now(),
    };

    // Convertir les dates si nécessaire
    if (updates.completedAt) {
      updateData.completedAt = Timestamp.fromDate(updates.completedAt);
    }

    if (updates.certificateIssuedAt) {
      updateData.certificateIssuedAt = Timestamp.fromDate(
        updates.certificateIssuedAt
      );
    }

    // Supprimer les champs qui ne doivent pas être mis à jour
    delete updateData.id;
    delete updateData.startedAt;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating course progress:', error);
    throw error;
  }
};

// Marquer une leçon comme terminée
export const markLessonAsComplete = async (
  progressId: string,
  lessonId: string
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentCompleted = docSnap.data().completedLessons || [];

      // Ajouter la leçon si elle n'est pas déjà dans la liste
      if (!currentCompleted.includes(lessonId)) {
        await updateDoc(docRef, {
          completedLessons: [...currentCompleted, lessonId],
          lastAccessedAt: Timestamp.now(),
        });
      }
    }
  } catch (error) {
    console.error('Error marking lesson as complete:', error);
    throw error;
  }
};

// Mettre à jour la leçon courante
export const updateCurrentLesson = async (
  progressId: string,
  lessonId: string
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    await updateDoc(docRef, {
      currentLessonId: lessonId,
      lastAccessedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error updating current lesson:', error);
    throw error;
  }
};

// Calculer et mettre à jour le pourcentage de progression
export const calculateProgressPercentage = async (
  progressId: string,
  totalLessons: number
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const completedLessons = docSnap.data().completedLessons || [];
      const percentage = Math.round(
        (completedLessons.length / totalLessons) * 100
      );

      await updateDoc(docRef, {
        progressPercentage: percentage,
        lastAccessedAt: Timestamp.now(),
      });

      // Si 100%, marquer comme terminé
      if (percentage === 100) {
        await updateDoc(docRef, {
          completedAt: Timestamp.now(),
        });
      }
    }
  } catch (error) {
    console.error('Error calculating progress percentage:', error);
    throw error;
  }
};

// Enregistrer un score de quiz
export const recordQuizScore = async (
  progressId: string,
  quizId: string,
  score: number,
  passed: boolean
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentScores = docSnap.data().quizScores || [];
      
      // Chercher si le quiz existe déjà
      const existingIndex = currentScores.findIndex(
        (q: any) => q.quizId === quizId
      );

      if (existingIndex >= 0) {
        // Mettre à jour le quiz existant
        currentScores[existingIndex] = {
          quizId,
          score,
          passed,
          attempts: currentScores[existingIndex].attempts + 1,
        };
      } else {
        // Ajouter un nouveau quiz
        currentScores.push({
          quizId,
          score,
          passed,
          attempts: 1,
        });
      }

      await updateDoc(docRef, {
        quizScores: currentScores,
        lastAccessedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error recording quiz score:', error);
    throw error;
  }
};

// Émettre un certificat
export const issueCertificate = async (
  progressId: string,
  certificateUrl: string
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    await updateDoc(docRef, {
      certificateIssued: true,
      certificateUrl,
      certificateIssuedAt: Timestamp.now(),
      lastAccessedAt: Timestamp.now(),
    });
  } catch (error) {
    console.error('Error issuing certificate:', error);
    throw error;
  }
};

// Incrémenter le temps de visionnage total
export const incrementWatchTime = async (
  progressId: string,
  minutes: number
): Promise<void> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentWatchTime = docSnap.data().totalWatchTime || 0;
      await updateDoc(docRef, {
        totalWatchTime: currentWatchTime + minutes,
        lastAccessedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error incrementing watch time:', error);
    throw error;
  }
};

// Vérifier si une formation est terminée
export const isCourseCompleted = async (
  progressId: string
): Promise<boolean> => {
  try {
    const docRef = doc(db, 'courseProgress', progressId);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data().progressPercentage === 100;
    }

    return false;
  } catch (error) {
    console.error('Error checking course completion:', error);
    return false;
  }
};

// Récupérer les statistiques de progression d'un client
export const getClientProgressStats = async (clientId: string) => {
  try {
    const progressList = await getClientProgressList(clientId);

    const totalCourses = progressList.length;
    const completedCourses = progressList.filter(
      (p) => p.progressPercentage === 100
    ).length;
    const inProgressCourses = progressList.filter(
      (p) => p.progressPercentage > 0 && p.progressPercentage < 100
    ).length;
    const certificatesEarned = progressList.filter(
      (p) => p.certificateIssued
    ).length;

    return {
      totalCourses,
      completedCourses,
      inProgressCourses,
      certificatesEarned,
    };
  } catch (error) {
    console.error('Error fetching client progress stats:', error);
    return {
      totalCourses: 0,
      completedCourses: 0,
      inProgressCourses: 0,
      certificatesEarned: 0,
    };
  }
};
