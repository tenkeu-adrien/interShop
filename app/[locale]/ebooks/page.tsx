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

        {/* E-books List - Banner Format */}
        {!loading && filteredEbooks.length > 0 && (
          <>
            <div className="space-y-4">
              {filteredEbooks.map((ebook) => (
                <Link
                  key={ebook.id}
                  href={`/ebooks/${ebook.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group block"
                >
                  <div className="flex flex-col md:flex-row">
                    {/* Cover Image - Banner Style */}
                    <div className="relative w-full md:w-80 h-48 md:h-auto bg-gray-200 flex-shrink-0">
                      {ebook.coverImageUrl ? (
                        <Image
                          src={ebook.coverImageUrl}
                          alt={ebook.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Book size={48} className="text-gray-400" />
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
                    <div className="flex-1 p-4">
                      <div className="flex flex-col h-full">
                        {/* Title & Author */}
                        <div className="mb-2">
                          <h3 className="text-base font-semibold text-gray-900 mb-1 group-hover:text-green-600 transition-colors">
                            {ebook.title}
                          </h3>
                          <p className="text-xs text-gray-600">
                            {t('by_author', { author: ebook.author })}
                          </p>
                        </div>

                        {/* Description */}
                        {ebook.description && (
                          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
                            {ebook.description}
                          </p>
                        )}

                        {/* Stats Row */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500 mb-3">
                          <div className="flex items-center gap-1">
                            <Star size={12} className="text-yellow-500 fill-current" />
                            <span className="font-medium">{typeof ebook.rating === 'number' ? ebook.rating.toFixed(1) : ebook.rating}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Book size={12} />
                            <span>{ebook.pages} {t('pages')}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Eye size={12} />
                            <span>{ebook.views} {t('views')}</span>
                          </div>
                        </div>

                        {/* Categories */}
                        {ebook.category && ebook.category.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {ebook.category.map((cat, index) => (
                              <span
                                key={index}
                                className="px-2 py-0.5 bg-green-50 text-green-700 rounded text-xs"
                              >
                                {cat}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Formats */}
                        {ebook.formats && ebook.formats.length > 0 && (
                          <div className="flex flex-wrap gap-1 mb-3">
                            {ebook.formats.map((format, index) => (
                              <span
                                key={index}
                                className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded text-xs font-medium"
                              >
                                {format.toUpperCase()}
                              </span>
                            ))}
                          </div>
                        )}

                        {/* Bottom Row - Price & Action */}
                        <div className="flex items-center justify-between mt-auto pt-2 border-t border-gray-100">
                          <div>
                            {ebook.priceUSD > 0 ? (
                              <span className="text-lg font-bold text-green-600">
                                ${ebook.priceUSD.toFixed(2)}
                              </span>
                            ) : (
                              <span className="text-lg font-bold text-green-600">{t('free')}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs text-green-600 font-medium">
                            <span>{t('view_details')}</span>
                            <ShoppingCart size={14} className="group-hover:translate-x-1 transition-transform" />
                          </div>
                        </div>
                      </div>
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
