'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Upload, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NewCoursePage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useTranslations('courses');
  const tCommon = useTranslations('common');

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    instructor: '',
    category: [] as string[],
    level: 'all-levels',
    language: 'fr',
    duration: { hours: 0, minutes: 0 },
    priceUSD: 0,
    thumbnailUrl: '',
    bannerUrl: '', // NOUVELLE
    totalLessons: 0,
  });

  const categories = ['Technology', 'Business', 'Marketing', 'Design', 'Finance', 'Development', 'Entrepreneurship'];
  const levels = [
    { value: 'all-levels', label: 'Tous niveaux' },
    { value: 'beginner', label: 'Débutant' },
    { value: 'intermediate', label: 'Intermédiaire' },
    { value: 'advanced', label: 'Avancé' },
  ];
  const languages = [
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English' },
  ];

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

    setLoading(true);
    try {
      const courseData = {
        ...formData,
        fournisseurId: user.id,
        fournisseurName: user.shopName || user.displayName,
        fournisseurVerified: user.isVerified || false,
        publishDate: new Date(),
        curriculum: [],
        requirements: ['Connexion internet', 'Motivation à apprendre'],
        whatYouWillLearn: ['Compétences pratiques', 'Connaissances théoriques'],
        currency: 'USD',
        enrolledCount: 0,
        rating: 0,
        reviewCount: 0,
        isActive: true,
        isFeatured: false,
        hasCertificate: true,
        lastUpdated: new Date(),
      };

      const response = await fetch('/api/mobile/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(courseData),
      });

      if (!response.ok) throw new Error('Erreur création formation');

      alert('Formation créée avec succès !');
      router.push('/dashboard/fournisseur/courses');
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la création de la formation');
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryToggle = (cat: string) => {
    setFormData(prev => ({
      ...prev,
      category: prev.category.includes(cat)
        ? prev.category.filter(c => c !== cat)
        : [...prev.category, cat]
    }));
  };

  // Redirection si pas connecté ou pas fournisseur
  if (!user) {
    router.push('/login');
    return null;
  }

  if (user.role !== 'fournisseur') {
    router.push('/dashboard');
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b">
        <div className="container mx-auto px-4 py-4">
          <Link
            href="/dashboard/fournisseur/courses"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <ArrowLeft size={16} />
            Retour à mes formations
          </Link>
          <h1 className="text-xl font-bold">Créer une nouvelle formation</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <form onSubmit={handleSubmit} className="max-w-3xl bg-white rounded-lg shadow p-6">
          {/* Title */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Titre *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="Le titre de votre formation"
            />
          </div>

          {/* Subtitle */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Sous-titre</label>
            <input
              type="text"
              value={formData.subtitle}
              onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          {/* Description */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Description *</label>
            <textarea
              required
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="Décrivez votre formation..."
            />
          </div>

          {/* Instructor */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Instructeur *</label>
            <input
              type="text"
              required
              value={formData.instructor}
              onChange={(e) => setFormData({ ...formData, instructor: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* Language */}
            <div>
              <label className="block text-sm font-medium mb-1">Langue *</label>
              <select
                value={formData.language}
                onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>

            {/* Level */}
            <div>
              <label className="block text-sm font-medium mb-1">Niveau *</label>
              <select
                value={formData.level}
                onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              >
                {levels.map(level => (
                  <option key={level.value} value={level.value}>{level.label}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            {/* Duration Hours */}
            <div>
              <label className="block text-sm font-medium mb-1">Durée (heures) *</label>
              <input
                type="number"
                required
                min="0"
                value={formData.duration.hours}
                onChange={(e) => setFormData({
                  ...formData,
                  duration: { ...formData.duration, hours: parseInt(e.target.value) }
                })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>

            {/* Duration Minutes */}
            <div>
              <label className="block text-sm font-medium mb-1">Minutes</label>
              <input
                type="number"
                min="0"
                max="59"
                value={formData.duration.minutes}
                onChange={(e) => setFormData({
                  ...formData,
                  duration: { ...formData.duration, minutes: parseInt(e.target.value) }
                })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>

            {/* Total Lessons */}
            <div>
              <label className="block text-sm font-medium mb-1">Nb. leçons *</label>
              <input
                type="number"
                required
                min="1"
                value={formData.totalLessons}
                onChange={(e) => setFormData({ ...formData, totalLessons: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>

          {/* Price */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Prix (USD) *</label>
            <input
              type="number"
              required
              min="0"
              step="0.01"
              value={formData.priceUSD}
              onChange={(e) => setFormData({ ...formData, priceUSD: parseFloat(e.target.value) })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
            />
          </div>

          {/* Categories */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2">Catégories *</label>
            <div className="flex flex-wrap gap-2">
              {categories.map(cat => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleCategoryToggle(cat)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    formData.category.includes(cat)
                      ? 'bg-green-600 text-white border-green-600'
                      : 'bg-white text-gray-700 border-gray-300 hover:border-green-600'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Thumbnail URL */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">URL de la miniature (carrée) *</label>
            <input
              type="url"
              required
              value={formData.thumbnailUrl}
              onChange={(e) => setFormData({ ...formData, thumbnailUrl: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="https://example.com/thumbnail.jpg"
            />
            <p className="text-xs text-gray-500 mt-1">Format carré ou portrait (ex: 500x500px)</p>
          </div>

          {/* Banner URL - NOUVEAU */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">URL de la bannière (horizontale) *</label>
            <input
              type="url"
              required
              value={formData.bannerUrl}
              onChange={(e) => setFormData({ ...formData, bannerUrl: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="https://example.com/banner.jpg"
            />
            <p className="text-xs text-gray-500 mt-1">Format 16:9 recommandé (ex: 1920x1080px). Visible sur la page de cours.</p>
          </div>

          {/* Submit */}
          <div className="flex gap-3 mt-6">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-sm"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" />
                  Création...
                </>
              ) : (
                <>
                  <Upload size={16} />
                  Créer la formation
                </>
              )}
            </button>
            <Link
              href="/dashboard/fournisseur/courses"
              className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm"
            >
              Annuler
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
