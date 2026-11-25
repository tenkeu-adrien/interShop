'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Book, Star, Eye, ShoppingCart, Search, Filter, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Ebook } from '@/types';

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
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-8">
        <div className="container mx-auto px-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-green-100 hover:text-white mb-3 text-sm"
          >
            <ArrowLeft size={16} />
            Retour à l'accueil
          </Link>
          <h1 className="text-2xl font-bold mb-1">{t('title')}</h1>
          <p className="text-sm text-green-100">{t('subtitle')}</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search & Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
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
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredEbooks.length === 0 && (
          <div className="text-center py-16">
            <Book className="mx-auto text-gray-400 mb-3" size={48} />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('no_ebooks')}</h3>
            <p className="text-sm text-gray-500">{tCommon('no_results')}</p>
          </div>
        )}

        {/* E-books Grid */}
        {!loading && filteredEbooks.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredEbooks.map((ebook) => (
                <Link
                  key={ebook.id}
                  href={`/ebooks/${ebook.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                >
                  {/* Cover Image */}
                  <div className="relative h-64 bg-gray-200">
                    {ebook.coverImageUrl ? (
                      <Image
                        src={ebook.coverImageUrl}
                        alt={ebook.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <Book size={64} className="text-gray-400" />
                      </div>
                    )}
                    
                    {/* Featured Badge */}
                    {ebook.isFeatured && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
                        {t('featured')}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3">
                    <h3 className="text-sm font-semibold text-gray-900 mb-1 line-clamp-2 group-hover:text-green-600 transition-colors">
                      {ebook.title}
                    </h3>
                    
                    <p className="text-xs text-gray-600 mb-2">
                      {t('by_author', { author: ebook.author })}
                    </p>

                    {/* Rating & Pages */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-500 fill-current" />
                        <span>{typeof ebook.rating === 'number' ? ebook.rating.toFixed(1) : ebook.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Book size={12} />
                        <span>{ebook.pages} {t('pages')}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Eye size={12} />
                        <span>{ebook.views}</span>
                      </div>
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between">
                      <div>
                        {ebook.priceUSD > 0 ? (
                          <span className="text-base font-bold text-green-600">
                            ${ebook.priceUSD.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-base font-bold text-green-600">{t('free')}</span>
                        )}
                      </div>
                      <ShoppingCart size={16} className="text-gray-400 group-hover:text-green-600 transition-colors" />
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Results Count */}
            <div className="mt-8 text-center text-gray-600">
              {filteredEbooks.length} {t('no_ebooks').toLowerCase()}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
