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
import { Ebook } from '@/types';

/**
 * Service de gestion des E-books
 */

// Récupérer tous les e-books (avec pagination)
export const getEbooks = async (
  limitCount: number = 20,
  lastDoc?: QueryDocumentSnapshot
): Promise<{ ebooks: Ebook[]; lastDoc: QueryDocumentSnapshot | null }> => {
  try {
    const constraints: QueryConstraint[] = [
      where('isActive', '==', true),
      orderBy('createdAt', 'desc'),
      limit(limitCount),
    ];

    if (lastDoc) {
      constraints.push(startAfter(lastDoc));
    }

    const q = query(collection(db, 'ebooks'), ...constraints);
    const snapshot = await getDocs(q);

    const ebooks = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      publishDate: doc.data().publishDate?.toDate() || new Date(),
    })) as Ebook[];

    const lastVisible = snapshot.docs[snapshot.docs.length - 1] || null;

    return { ebooks, lastDoc: lastVisible };
  } catch (error) {
    console.error('Error fetching ebooks:', error);
    throw error;
  }
};

// Récupérer les e-books par fournisseur
export const getEbooksByFournisseur = async (
  fournisseurId: string
): Promise<Ebook[]> => {
  try {
    const q = query(
      collection(db, 'ebooks'),
      where('fournisseurId', '==', fournisseurId),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      publishDate: doc.data().publishDate?.toDate() || new Date(),
    })) as Ebook[];
  } catch (error) {
    console.error('Error fetching ebooks by fournisseur:', error);
    throw error;
  }
};

// Récupérer un e-book par ID
export const getEbookById = async (id: string): Promise<Ebook | null> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      createdAt: docSnap.data().createdAt?.toDate() || new Date(),
      updatedAt: docSnap.data().updatedAt?.toDate() || new Date(),
      publishDate: docSnap.data().publishDate?.toDate() || new Date(),
    } as Ebook;
  } catch (error) {
    console.error('Error fetching ebook by id:', error);
    throw error;
  }
};

// Récupérer les e-books en vedette (featured)
export const getFeaturedEbooks = async (): Promise<Ebook[]> => {
  try {
    const q = query(
      collection(db, 'ebooks'),
      where('isActive', '==', true),
      where('isFeatured', '==', true),
      orderBy('sales', 'desc'),
      limit(10)
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      publishDate: doc.data().publishDate?.toDate() || new Date(),
    })) as Ebook[];
  } catch (error) {
    console.error('Error fetching featured ebooks:', error);
    throw error;
  }
};

// Rechercher des e-books
export const searchEbooks = async (
  searchTerm: string,
  filters?: {
    category?: string;
    language?: string;
    minPrice?: number;
    maxPrice?: number;
  }
): Promise<Ebook[]> => {
  try {
    const constraints: QueryConstraint[] = [where('isActive', '==', true)];

    if (filters?.category) {
      constraints.push(where('category', 'array-contains', filters.category));
    }

    if (filters?.language) {
      constraints.push(where('language', '==', filters.language));
    }

    constraints.push(orderBy('createdAt', 'desc'), limit(50));

    const q = query(collection(db, 'ebooks'), ...constraints);
    const snapshot = await getDocs(q);

    let ebooks = snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate() || new Date(),
      updatedAt: doc.data().updatedAt?.toDate() || new Date(),
      publishDate: doc.data().publishDate?.toDate() || new Date(),
    })) as Ebook[];

    // Filtrage par prix côté client
    if (filters?.minPrice !== undefined) {
      ebooks = ebooks.filter((ebook) => ebook.priceUSD >= filters.minPrice!);
    }

    if (filters?.maxPrice !== undefined) {
      ebooks = ebooks.filter((ebook) => ebook.priceUSD <= filters.maxPrice!);
    }

    // Recherche textuelle côté client
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      ebooks = ebooks.filter(
        (ebook) =>
          ebook.title.toLowerCase().includes(term) ||
          ebook.author.toLowerCase().includes(term) ||
          ebook.description.toLowerCase().includes(term)
      );
    }

    return ebooks;
  } catch (error) {
    console.error('Error searching ebooks:', error);
    throw error;
  }
};

// Créer un nouvel e-book
export const createEbook = async (
  ebookData: Omit<Ebook, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'ebooks'), {
      ...ebookData,
      publishDate: Timestamp.fromDate(ebookData.publishDate),
      createdAt: now,
      updatedAt: now,
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating ebook:', error);
    throw error;
  }
};

// Mettre à jour un e-book
export const updateEbook = async (
  id: string,
  updates: Partial<Ebook>
): Promise<void> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    const updateData: any = {
      ...updates,
      updatedAt: Timestamp.now(),
    };

    // Convertir les dates si nécessaire
    if (updates.publishDate) {
      updateData.publishDate = Timestamp.fromDate(updates.publishDate);
    }

    // Supprimer les champs qui ne doivent pas être mis à jour
    delete updateData.id;
    delete updateData.createdAt;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating ebook:', error);
    throw error;
  }
};

// Supprimer un e-book
export const deleteEbook = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    await deleteDoc(docRef);
  } catch (error) {
    console.error('Error deleting ebook:', error);
    throw error;
  }
};

// Incrémenter les vues d'un e-book
export const incrementEbookViews = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentViews = docSnap.data().views || 0;
      await updateDoc(docRef, {
        views: currentViews + 1,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error incrementing ebook views:', error);
    // Ne pas propager l'erreur pour ne pas bloquer l'affichage
  }
};

// Incrémenter les ventes d'un e-book
export const incrementEbookSales = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentSales = docSnap.data().sales || 0;
      await updateDoc(docRef, {
        sales: currentSales + 1,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error incrementing ebook sales:', error);
    throw error;
  }
};

// Mettre à jour la note moyenne d'un e-book
export const updateEbookRating = async (
  id: string,
  newRating: number,
  isNewReview: boolean
): Promise<void> => {
  try {
    const docRef = doc(db, 'ebooks', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentRating = docSnap.data().rating || 0;
      const currentReviewCount = docSnap.data().reviewCount || 0;

      let updatedRating: number;
      let updatedReviewCount: number;

      if (isNewReview) {
        // Nouvelle review
        updatedReviewCount = currentReviewCount + 1;
        updatedRating =
          (currentRating * currentReviewCount + newRating) / updatedReviewCount;
      } else {
        // Mise à jour d'une review existante (recalcul nécessaire)
        updatedReviewCount = currentReviewCount;
        updatedRating = newRating; // Simplification : on remplace
      }

      await updateDoc(docRef, {
        rating: updatedRating,
        reviewCount: updatedReviewCount,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.error('Error updating ebook rating:', error);
    throw error;
  }
};
