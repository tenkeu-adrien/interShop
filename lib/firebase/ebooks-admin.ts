// Services Firebase Admin pour E-books (côté serveur)
import { db } from './admin-config';
import type { Ebook } from '@/types';

/**
 * Récupérer tous les e-books
 */
export async function getEbooks(limit: number = 20) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const ebooksRef = db.collection('ebooks');
    const snapshot = await ebooksRef
      .where('isActive', '==', true)
      .limit(limit)
      .get();

    const ebooks: Ebook[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Ebook));

    // Trier côté client par createdAt
    ebooks.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    return {
      ebooks,
      lastDoc: snapshot.docs[snapshot.docs.length - 1] || null
    };
  } catch (error) {
    console.error('❌ Error fetching ebooks:', error);
    return { ebooks: [], lastDoc: null };
  }
}

/**
 * Rechercher des e-books avec filtres
 */
export async function searchEbooks(searchTerm: string, filters: any = {}) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    let query = db.collection('ebooks').where('isActive', '==', true);

    // Filtres
    if (filters.category) {
      query = query.where('category', '==', filters.category);
    }
    if (filters.language) {
      query = query.where('language', '==', filters.language);
    }
    if (filters.fournisseurId) {
      query = query.where('fournisseurId', '==', filters.fournisseurId);
    }

    const snapshot = await query.get();
    
    let ebooks: Ebook[] = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    } as Ebook));

    // Trier côté client par createdAt
    ebooks.sort((a, b) => {
      const dateA = new Date(a.createdAt || 0).getTime();
      const dateB = new Date(b.createdAt || 0).getTime();
      return dateB - dateA;
    });

    // Recherche textuelle côté client
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      ebooks = ebooks.filter(ebook => 
        ebook.title.toLowerCase().includes(searchLower) ||
        ebook.description.toLowerCase().includes(searchLower) ||
        ebook.author.toLowerCase().includes(searchLower)
      );
    }

    // Filtres de prix côté client
    if (filters.minPrice !== undefined) {
      ebooks = ebooks.filter(ebook => ebook.priceUSD >= filters.minPrice);
    }
    if (filters.maxPrice !== undefined) {
      ebooks = ebooks.filter(ebook => ebook.priceUSD <= filters.maxPrice);
    }

    return ebooks;
  } catch (error) {
    console.error('❌ Error searching ebooks:', error);
    return [];
  }
}

/**
 * Récupérer un e-book par ID
 */
export async function getEbookById(id: string): Promise<Ebook | null> {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    const doc = await db.collection('ebooks').doc(id).get();
    
    if (!doc.exists) {
      return null;
    }

    return {
      id: doc.id,
      ...doc.data()
    } as Ebook;
  } catch (error) {
    console.error('❌ Error fetching ebook:', error);
    return null;
  }
}

/**
 * Créer un nouvel e-book
 */
export async function createEbook(ebookData: Omit<Ebook, 'id' | 'createdAt' | 'updatedAt'>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    // ✅ VALIDATION DES DONNÉES
    if (!ebookData.title || ebookData.title.trim().length === 0) {
      throw new Error('Title is required');
    }
    if (!ebookData.author || ebookData.author.trim().length === 0) {
      throw new Error('Author is required');
    }
    if (!ebookData.fournisseurId || ebookData.fournisseurId.trim().length === 0) {
      throw new Error('Fournisseur ID is required');
    }
    if (ebookData.priceUSD < 0 || ebookData.priceUSD > 10000) {
      throw new Error('Invalid price');
    }
    if (ebookData.pages && (ebookData.pages < 1 || ebookData.pages > 10000)) {
      throw new Error('Invalid page count');
    }
    
    // ✅ SANITIZATION - Nettoyer les chaînes de caractères
    const sanitizedData = {
      ...ebookData,
      title: ebookData.title.trim().substring(0, 200),
      subtitle: ebookData.subtitle?.trim().substring(0, 300) || '',
      description: ebookData.description.trim().substring(0, 2000),
      author: ebookData.author.trim().substring(0, 100),
      isbn: ebookData.isbn?.trim().substring(0, 20) || '',
      fournisseurId: ebookData.fournisseurId.trim(),
      fournisseurName: ebookData.fournisseurName?.trim().substring(0, 100) || '',
    };
    
    const now = new Date().toISOString();
    const docRef = await db.collection('ebooks').add({
      ...sanitizedData,
      createdAt: now,
      updatedAt: now,
      isActive: true,
      totalSales: 0,
      rating: 0,
      reviewCount: 0,
      views: 0,
    });

    return {
      id: docRef.id,
      ...sanitizedData,
      createdAt: now,
      updatedAt: now,
    };
  } catch (error) {
    console.error('❌ Error creating ebook:', error);
    throw error;
  }
}

/**
 * Mettre à jour un e-book
 */
export async function updateEbook(id: string, updates: Partial<Ebook>) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('ebooks').doc(id).update({
      ...updates,
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error('❌ Error updating ebook:', error);
    throw error;
  }
}

/**
 * Supprimer un e-book (soft delete)
 */
export async function deleteEbook(id: string) {
  try {
    if (!db) throw new Error('Firebase Admin not initialized');
    
    await db.collection('ebooks').doc(id).update({
      isActive: false,
      updatedAt: new Date().toISOString()
    });

    return true;
  } catch (error) {
    console.error('❌ Error deleting ebook:', error);
    throw error;
  }
}
