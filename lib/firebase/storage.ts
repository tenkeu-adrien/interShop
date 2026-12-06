import { storage } from './config';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';

/**
 * Valide un fichier image
 */
export function validateImageFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 10 * 1024 * 1024; // 10MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Format non supporté. Utilisez JPG, PNG ou WEBP.' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'L\'image est trop grande. Maximum 10MB.' };
  }

  return { valid: true };
}

/**
 * Valide un fichier vidéo
 */
export function validateVideoFile(file: File): { valid: boolean; error?: string } {
  const maxSize = 100 * 1024 * 1024; // 100MB
  const allowedTypes = ['video/mp4', 'video/webm', 'video/ogg'];

  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Format non supporté. Utilisez MP4, WEBM ou OGG.' };
  }

  if (file.size > maxSize) {
    return { valid: false, error: 'La vidéo est trop grande. Maximum 100MB.' };
  }

  return { valid: true };
}

/**
 * Compresse une image (simulation - retourne le fichier original)
 * Pour une vraie compression, utiliser browser-image-compression
 */
export async function compressImage(file: File): Promise<File> {
  // Pour l'instant, retourne le fichier original
  // TODO: Implémenter une vraie compression avec browser-image-compression
  return file;
}

/**
 * Upload une image sur Firebase Storage
 * @param file - Le fichier à uploader
 * @param folder - Le dossier dans Storage ('ebooks', 'courses', etc.)
 * @returns L'URL de téléchargement de l'image
 */
export async function uploadImage(file: File, folder: string): Promise<string> {
  try {
    // Générer un nom de fichier unique
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}_${randomString}.${fileExtension}`;
    
    // Créer la référence
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    // Upload le fichier
    const snapshot = await uploadBytes(storageRef, file);
    
    // Récupérer l'URL de téléchargement
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return downloadURL;
  } catch (error) {
    console.error('Erreur lors de l\'upload de l\'image:', error);
    throw new Error('Échec de l\'upload de l\'image');
  }
}

/**
 * Upload une vidéo sur Firebase Storage
 * @param file - Le fichier vidéo à uploader
 * @param folder - Le dossier dans Storage
 * @returns L'URL de téléchargement de la vidéo
 */
export async function uploadVideo(file: File, folder: string): Promise<string> {
  try {
    // Générer un nom de fichier unique
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(2, 15);
    const fileExtension = file.name.split('.').pop();
    const fileName = `${timestamp}_${randomString}.${fileExtension}`;
    
    // Créer la référence
    const storageRef = ref(storage, `${folder}/${fileName}`);
    
    // Upload le fichier
    const snapshot = await uploadBytes(storageRef, file);
    
    // Récupérer l'URL de téléchargement
    const downloadURL = await getDownloadURL(snapshot.ref);
    
    return downloadURL;
  } catch (error) {
    console.error('Erreur lors de l\'upload de la vidéo:', error);
    throw new Error('Échec de l\'upload de la vidéo');
  }
}

/**
 * Upload plusieurs images sur Firebase Storage
 * @param files - Les fichiers à uploader
 * @param folder - Le dossier dans Storage
 * @returns Un tableau d'URLs de téléchargement
 */
export async function uploadMultipleImages(files: File[], folder: string): Promise<string[]> {
  try {
    const uploadPromises = files.map(file => uploadImage(file, folder));
    const urls = await Promise.all(uploadPromises);
    return urls;
  } catch (error) {
    console.error('Erreur lors de l\'upload des images:', error);
    throw new Error('Échec de l\'upload des images');
  }
}
