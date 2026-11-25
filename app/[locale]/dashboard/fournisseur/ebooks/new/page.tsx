'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { useTranslations } from 'next-intl';
import { ArrowLeft, Upload, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function NewEbookPage() {
  const router = useRouter();
  const { user } = useAuthStore();
  const t = useTranslations('ebooks');
  const tCommon = useTranslations('common');

  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    description: '',
    author: '',
    category: [] as string[],
    language: 'fr',
    pages: 0,
    isbn: '',
    formats: ['pdf'],
    priceUSD: 0,
    coverImageUrl: '',
    previewPages: 10,
  });

  const categories = ['Technology', 'Business', 'Marketing', 'Design', 'Finance', 'Development', 'Entrepreneurship'];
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

    setLoading(true);
    try {
      const ebookData = {
        ...formData,
        fournisseurId: user.id,
        fournisseurName: user.shopName || user.displayName,
        fournisseurVerified: user.isVerified || false,
        publishDate: new Date(),
        fileUrls: { pdf: 'https://storage.example.com/ebooks/placeholder.pdf' },
        fileSize: 10,
        currency: 'USD',
        sales: 0,
        rating: 0,
        reviewCount: 0,
        views: 0,
        isActive: true,
        isFeatured: false,
      };

      const response = await fetch('/api/mobile/ebooks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(ebookData),
      });

      if (!response.ok) throw new Error('Erreur création e-book');

      alert('E-book créé avec succès !');
      router.push('/dashboard/fournisseur/ebooks');
    } catch (error) {
      console.error('Erreur:', error);
      alert('Erreur lors de la création de l\'e-book');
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
            href="/dashboard/fournisseur/ebooks"
            className="inline-flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-2"
          >
            <ArrowLeft size={16} />
            Retour à mes e-books
          </Link>
          <h1 className="text-xl font-bold">Créer un nouvel e-book</h1>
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
              placeholder="Le titre de votre e-book"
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
              placeholder="Décrivez votre e-book..."
            />
          </div>

          {/* Author */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Auteur *</label>
            <input
              type="text"
              required
              value={formData.author}
              onChange={(e) => setFormData({ ...formData, author: e.target.value })}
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

            {/* Pages */}
            <div>
              <label className="block text-sm font-medium mb-1">Nombre de pages *</label>
              <input
                type="number"
                required
                min="1"
                value={formData.pages}
                onChange={(e) => setFormData({ ...formData, pages: parseInt(e.target.value) })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            {/* ISBN */}
            <div>
              <label className="block text-sm font-medium mb-1">ISBN</label>
              <input
                type="text"
                value={formData.isbn}
                onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                className="w-full px-3 py-2 border rounded-lg text-sm"
                placeholder="978-X-XXX-XXXXX-X"
              />
            </div>

            {/* Price */}
            <div>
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

          {/* Cover Image URL */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">URL de la couverture *</label>
            <input
              type="url"
              required
              value={formData.coverImageUrl}
              onChange={(e) => setFormData({ ...formData, coverImageUrl: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg text-sm"
              placeholder="https://example.com/cover.jpg"
            />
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
                  Créer l'e-book
                </>
              )}
            </button>
            <Link
              href="/dashboard/fournisseur/ebooks"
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
