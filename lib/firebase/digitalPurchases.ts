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
import { DigitalPurchase, DigitalProductType } from '@/types';

/**
 * Service de gestion des achats de produits numériques (E-books & Formations)
 */

// Récupérer tous les achats d'un client
export const getClientPurchases = async (
  clientId: string
): Promise<DigitalPurchase[]> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('clientId', '==', clientId),
      where('paymentStatus', '==', 'completed'),
      orderBy('purchasedAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      purchasedAt: doc.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: doc.data().accessExpiresAt?.toDate() || undefined,
    })) as DigitalPurchase[];
  } catch (error) {
    console.error('Error fetching client purchases:', error);
    throw error;
  }
};

// Récupérer les achats d'e-books d'un client
export const getClientEbookPurchases = async (
  clientId: string
): Promise<DigitalPurchase[]> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('clientId', '==', clientId),
      where('productType', '==', 'ebook'),
      where('paymentStatus', '==', 'completed'),
      orderBy('purchasedAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      purchasedAt: doc.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: doc.data().accessExpiresAt?.toDate() || undefined,
    })) as DigitalPurchase[];
  } catch (error) {
    console.error('Error fetching client ebook purchases:', error);
    throw error;
  }
};

// Récupérer les achats de formations d'un client
export const getClientCoursePurchases = async (
  clientId: string
): Promise<DigitalPurchase[]> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('clientId', '==', clientId),
      where('productType', '==', 'video-course'),
      where('paymentStatus', '==', 'completed'),
      orderBy('purchasedAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      purchasedAt: doc.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: doc.data().accessExpiresAt?.toDate() || undefined,
    })) as DigitalPurchase[];
  } catch (error) {
    console.error('Error fetching client course purchases:', error);
    throw error;
  }
};

// Récupérer les ventes d'un fournisseur
export const getFournisseurSales = async (
  fournisseurId: string
): Promise<DigitalPurchase[]> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('fournisseurId', '==', fournisseurId),
      where('paymentStatus', '==', 'completed'),
      orderBy('purchasedAt', 'desc')
    );

    const snapshot = await getDocs(q);

    return snapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
      purchasedAt: doc.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: doc.data().accessExpiresAt?.toDate() || undefined,
    })) as DigitalPurchase[];
  } catch (error) {
    console.error('Error fetching fournisseur sales:', error);
    throw error;
  }
};

// Vérifier si un client a acheté un produit
export const hasClientPurchased = async (
  clientId: string,
  productId: string,
  productType: DigitalProductType
): Promise<boolean> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('clientId', '==', clientId),
      where('productId', '==', productId),
      where('productType', '==', productType),
      where('paymentStatus', '==', 'completed'),
      where('accessGranted', '==', true)
    );

    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking purchase status:', error);
    return false;
  }
};

// Récupérer un achat spécifique
export const getPurchaseById = async (
  id: string
): Promise<DigitalPurchase | null> => {
  try {
    const docRef = doc(db, 'digitalPurchases', id);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
      purchasedAt: docSnap.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: docSnap.data().accessExpiresAt?.toDate() || undefined,
    } as DigitalPurchase;
  } catch (error) {
    console.error('Error fetching purchase by id:', error);
    throw error;
  }
};

// Récupérer l'achat d'un produit par un client
export const getClientProductPurchase = async (
  clientId: string,
  productId: string,
  productType: DigitalProductType
): Promise<DigitalPurchase | null> => {
  try {
    const q = query(
      collection(db, 'digitalPurchases'),
      where('clientId', '==', clientId),
      where('productId', '==', productId),
      where('productType', '==', productType),
      where('paymentStatus', '==', 'completed')
    );

    const snapshot = await getDocs(q);

    if (snapshot.empty) {
      return null;
    }

    const doc = snapshot.docs[0];
    return {
      id: doc.id,
      ...doc.data(),
      purchasedAt: doc.data().purchasedAt?.toDate() || new Date(),
      accessExpiresAt: doc.data().accessExpiresAt?.toDate() || undefined,
    } as DigitalPurchase;
  } catch (error) {
    console.error('Error fetching client product purchase:', error);
    throw error;
  }
};

// Créer un nouvel achat
export const createPurchase = async (
  purchaseData: Omit<DigitalPurchase, 'id' | 'purchasedAt'>
): Promise<string> => {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, 'digitalPurchases'), {
      ...purchaseData,
      accessExpiresAt: purchaseData.accessExpiresAt
        ? Timestamp.fromDate(purchaseData.accessExpiresAt)
        : null,
      purchasedAt: now,
    });

    return docRef.id;
  } catch (error) {
    console.error('Error creating purchase:', error);
    throw error;
  }
};

// Mettre à jour un achat
export const updatePurchase = async (
  id: string,
  updates: Partial<DigitalPurchase>
): Promise<void> => {
  try {
    const docRef = doc(db, 'digitalPurchases', id);
    const updateData: any = { ...updates };

    // Convertir les dates si nécessaire
    if (updates.accessExpiresAt) {
      updateData.accessExpiresAt = Timestamp.fromDate(updates.accessExpiresAt);
    }

    // Supprimer les champs qui ne doivent pas être mis à jour
    delete updateData.id;
    delete updateData.purchasedAt;

    await updateDoc(docRef, updateData);
  } catch (error) {
    console.error('Error updating purchase:', error);
    throw error;
  }
};

// Incrémenter le compteur de téléchargements
export const incrementDownloadCount = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'digitalPurchases', id);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const currentCount = docSnap.data().downloadCount || 0;
      const maxDownloads = docSnap.data().maxDownloads;

      // Vérifier si la limite est atteinte
      if (maxDownloads && currentCount >= maxDownloads) {
        throw new Error('Download limit reached');
      }

      await updateDoc(docRef, {
        downloadCount: currentCount + 1,
      });
    }
  } catch (error) {
    console.error('Error incrementing download count:', error);
    throw error;
  }
};

// Accorder l'accès à un produit (après paiement)
export const grantAccess = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'digitalPurchases', id);
    await updateDoc(docRef, {
      accessGranted: true,
      paymentStatus: 'completed',
    });
  } catch (error) {
    console.error('Error granting access:', error);
    throw error;
  }
};

// Révoquer l'accès à un produit
export const revokeAccess = async (id: string): Promise<void> => {
  try {
    const docRef = doc(db, 'digitalPurchases', id);
    await updateDoc(docRef, {
      accessGranted: false,
    });
  } catch (error) {
    console.error('Error revoking access:', error);
    throw error;
  }
};
