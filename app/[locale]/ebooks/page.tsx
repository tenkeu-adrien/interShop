'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Book, Search, Filter, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Ebook } from '@/types';
import ImageSlider from '@/components/ui/ImageSlider';
import { getDisplayOriginalPrice, getDiscountPercentage } from '@/lib/utils/price';

export default function EbooksPage() {
  const t = useTranslations('ebooks');
  const tCommon = useTranslations('common');

  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');

  useEffect(() => {
    fetchEbooks();
  }, []);

  const fetchEbooks = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/mobile/ebooks');
      const data = await response.json();
      
      if (data.success) {
        setEbooks(data.ebooks || []);
      }
    } catch (error) {
      console.error('Error fetching ebooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredEbooks = ebooks.filter((ebook) => {
    const matchesSearch = searchTerm
      ? ebook.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ebook.author.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    
    const matchesCategory = selectedCategory
      ? ebook.category.includes(selectedCategory)
      : true;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-6">
        <div className="container mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-green-100 hover:text-white mb-2 text-xs"
          >
            <ArrowLeft size={14} />
            Retour à l'accueil
          </Link>
          <h1 className="text-lg font-bold mb-1">{t('title')}</h1>
          <p className="text-xs text-green-100">{t('subtitle')}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-6">
        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
              >
                <option value="">{t('filter_by_category')}</option>
                <option value="Business">Business</option>
                <option value="Technology">Technology</option>
                <option value="Marketing">Marketing</option>
                <option value="Development">Development</option>
                <option value="Design">Design</option>
              </select>
            </div>
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="flex justify-center items-center py-16">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredEbooks.length === 0 && (
          <div className="text-center py-12">
            <Book className="mx-auto text-gray-400 mb-2" size={40} />
            <h3 className="text-base font-semibold text-gray-700 mb-1">{t('no_ebooks')}</h3>
            <p className="text-xs text-gray-500">{tCommon('no_results')}</p>
          </div>
        )}

        {/* E-books List - 2 par ligne, Couverture + Titre */}
        {!loading && filteredEbooks.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredEbooks.map((ebook) => (
                <Link
                  key={ebook.id}
                  href={`/ebooks/${ebook.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group block"
                >
                  {/* Slider d'images */}
                  <div className="relative">
                    <ImageSlider
                      images={ebook.coverImageUrls && ebook.coverImageUrls.length > 0 ? ebook.coverImageUrls : []}
                      alt={ebook.title}
                      className="w-full h-48 md:h-56"
                      showTitle={false}
                      title={ebook.title}
                    />
                  </div>
                  
                  {/* Titre en dessous avec un peu d'espace */}
                  <div className="p-4">
                    <h3 className="text-base font-semibold text-gray-900 group-hover:text-green-600 transition-colors line-clamp-2 mb-2">
                      {ebook.title}
                    </h3>
                    
                    {/* Prix : le prix barré est toujours affiché et toujours supérieur au prix de vente */}
                    <div className="flex items-center gap-2">
                      {getDisplayOriginalPrice(ebook.priceUSD, ebook.originalPriceUSD) > 0 && (
                        <span className="text-sm text-gray-500 line-through decoration-2">
                          ${getDisplayOriginalPrice(ebook.priceUSD, ebook.originalPriceUSD).toFixed(2)}
                        </span>
                      )}
                      <span className="text-lg font-bold text-green-600">
                        ${ebook.priceUSD.toFixed(2)}
                      </span>
                      {getDiscountPercentage(ebook.priceUSD, ebook.originalPriceUSD) > 0 && (
                        <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded">
                          -{getDiscountPercentage(ebook.priceUSD, ebook.originalPriceUSD)}%
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Results Count */}
            <div className="mt-6 text-center text-xs text-gray-600">
              {filteredEbooks.length} e-book{filteredEbooks.length > 1 ? 's' : ''} trouvé{filteredEbooks.length > 1 ? 's' : ''}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
