'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Upload, Loader2, X, Image as ImageIcon } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { uploadMultipleImages } from '@/lib/firebase/storage';

export default function NewCoursePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useTranslations('courses');
  const tCommon = useTranslations('common');

  const [loading, setLoading] = useState(false);
  const [title, setTitle] = useState('');
  const [priceUSD, setPriceUSD] = useState<number>(0);
  const [originalPriceUSD, setOriginalPriceUSD] = useState<number>(0);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    // Limiter à 5 images maximum
    const newFiles = [...selectedFiles, ...files].slice(0, 5);
    setSelectedFiles(newFiles);

    // Créer les previews
    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setPreviewUrls(newPreviews);
  };

  const removeImage = (index: number) => {
    const newFiles = selectedFiles.filter((_, i) => i !== index);
    const newPreviews = previewUrls.filter((_, i) => i !== index);
    
    // Libérer la mémoire
    URL.revokeObjectURL(previewUrls[index]);
    
    setSelectedFiles(newFiles);
    setPreviewUrls(newPreviews);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user?.id) {
      alert('Vous devez être connecté');
      return;
    }

    if (user.role !== 'fournisseur') {
      alert('Réservé aux fournisseurs');
      return;
    }

    if (!title.trim()) {
      alert('Le titre est obligatoire');
      return;
    }

    if (priceUSD <= 0) {
      alert('Le prix de vente doit être supérieur à 0');
      return;
    }

    if (originalPriceUSD <= 0) {
      alert('Le prix barré est obligatoire');
      return;
    }

    if (originalPriceUSD <= priceUSD) {
      alert('Le prix barré doit être supérieur au prix de vente');
      return;
    }

    if (selectedFiles.length === 0) {
      alert('Veuillez ajouter au moins une bannière');
      return;
    }

    setLoading(true);
    try {
      // 1. Upload des images sur Firebase Storage
      console.log('📤 Upload des images...');
      const bannerUrls = await uploadMultipleImages(selectedFiles, 'courses/banners');
      console.log('✅ Images uploadées:', bannerUrls);

      // 2. Créer la formation
      const courseData = {
        title: title.trim(),
        subtitle: '',
        description: '',
        thumbnailUrl: bannerUrls[0], // Première image comme thumbnail
        bannerUrls: bannerUrls, // Toutes les images pour le slider
        trailerUrl: '',
        category: [],
        language: 'fr',
        level: 'all-levels',
        chaptersCount: 0,
        videosCount: 0,
        totalDuration: { hours: 0, minutes: 0 },
        chapterIds: [],
        hasQuizzes: false,
        hasCertificate: false,
        hasDownloadableResources: false,
        priceUSD: priceUSD,
        originalPriceUSD: originalPriceUSD,
        currency: 'USD',
        learningObjectives: [],
        requirements: [],
        targetAudience: [],
        enrolledStudents: 0,
        sales: 0,
        rating: 0,
        reviewCount: 0,
        completionRate: 0,
        isActive: true,
        isFeatured: false,
        fournisseurId: user.id,
        fournisseurName: user.shopName || user.displayName,
        fournisseurVerified: user.isVerified || false,
      };

      console.log('📝 Création de la formation...');
      const response = await fetch('/api/mobile/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erreur création formation');
      }

      console.log('✅ Formation créée avec succès !');
      alert('Formation créée avec succès !');
      router.push('/dashboard/fournisseur/courses');
    } catch (error) {
      console.error('❌ Erreur:', error);
      alert(error instanceof Error ? error.message : 'Erreur lors de la création de la formation');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="mb-6">
          <Link
            href="/dashboard/fournisseur/courses"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-4"
          >
            <ArrowLeft size={20} />
            Retour aux formations
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Nouvelle formation</h1>
          <p className="text-sm text-gray-600 mt-1">
            Ajoutez une ou plusieurs bannières et un titre pour votre formation
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow-sm p-6 space-y-6">
          {/* Titre */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Titre de la formation *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Formation complète React et Next.js"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              required
              maxLength={200}
            />
            <p className="text-xs text-gray-500 mt-1">{title.length}/200 caractères</p>
          </div>

          {/* Prix */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Prix original (barré) */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prix barré / prix original (USD) *
              </label>
              <input
                type="number"
                value={originalPriceUSD}
                onChange={(e) => setOriginalPriceUSD(Number(e.target.value))}
                placeholder="99"
                min="0"
                step="0.01"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-500 mt-1">Prix barré affiché (doit être supérieur au prix de vente)</p>
            </div>

            {/* Prix actuel */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Prix actuel (USD) *
              </label>
              <input
                type="number"
                value={priceUSD}
                onChange={(e) => setPriceUSD(Number(e.target.value))}
                placeholder="49"
                min="0"
                step="0.01"
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <p className="text-xs text-gray-500 mt-1">Prix de vente affiché</p>
            </div>
          </div>

          {/* Upload bannières */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Bannières de formation * (1 à 5 images)
            </label>
            <p className="text-xs text-gray-600 mb-3">
              Ajoutez des images attrayantes pour votre formation. Recommandé : 1920x1080px (16:9)
            </p>

            {/* Zone d'upload */}
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-green-500 transition-colors">
              <input
                type="file"
                id="banner-upload"
                accept="image/*"
                multiple
                onChange={handleFileSelect}
                className="hidden"
                disabled={selectedFiles.length >= 5}
              />
              <label
                htmlFor="banner-upload"
                className={`cursor-pointer ${selectedFiles.length >= 5 ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <Upload className="mx-auto text-gray-400 mb-2" size={48} />
                <p className="text-sm text-gray-600 font-medium">
                  {selectedFiles.length >= 5 
                    ? 'Maximum 5 images atteint' 
                    : 'Cliquez pour ajouter des images'}
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  PNG, JPG, WEBP jusqu'à 10MB
                </p>
              </label>
            </div>

            {/* Preview des images */}
            {previewUrls.length > 0 && (
              <div className="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4">
                {previewUrls.map((url, index) => (
                  <div key={index} className="relative group">
                    <div className="relative aspect-video bg-gray-100 rounded-lg overflow-hidden">
                      <Image
                        src={url}
                        alt={`Bannière ${index + 1}`}
                        fill
                        className="object-cover"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X size={16} />
                      </button>
                    </div>
                    <p className="text-xs text-center text-gray-600 mt-1">
                      Image {index + 1}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Buttons */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || !title.trim() || selectedFiles.length === 0}
              className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={20} className="animate-spin" />
                  Création...
                </>
              ) : (
                'Créer la formation'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
