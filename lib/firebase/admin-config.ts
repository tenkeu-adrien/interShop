// Configuration Firebase pour les scripts Node.js (admin/seed)
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import * as dotenv from 'dotenv';

// Charger les variables d'environnement
dotenv.config();

// Initialize Firebase Admin
let adminApp;
let adminDb;

try {
  if (getApps().length === 0) {
    // Utiliser les credentials Admin
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');
    
    if (!privateKey || !process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL) {
      console.error('❌ Variables Admin Firebase manquantes dans .env');
      throw new Error('Firebase Admin config incomplete');
    }
    
    adminApp = initializeApp({
      credential: cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
    });
    
    console.log('✅ Firebase Admin initialisé avec succès');
  } else {
    adminApp = getApps()[0];
  }
  
  adminDb = getFirestore(adminApp);
} catch (error) {
  console.error('❌ Erreur initialisation Firebase Admin:', error);
  adminDb = null;
}

export { adminDb as db };
export default adminApp;
