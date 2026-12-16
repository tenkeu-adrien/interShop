'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { Book, Star, Eye, ShoppingCart, Download, FileText, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { Ebook } from '@/types';
import { getDisplayOriginalPrice, getDiscountPercentage } from '@/lib/utils/price';

export default function EbookDetailPage() {
  const params = useParams();
  const ebookId = params.id as string;
  
  const t = useTranslations('ebooks');
  const tCommon = useTranslations('common');

  const [ebook, setEbook] = useState<Ebook | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (ebookId) {
      fetchEbook();
    }
  }, [ebookId]);

  const fetchEbook = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/mobile/ebooks/${ebookId}`);
      const data = await response.json();
      
      if (data.success) {
        setEbook(data.ebook);
      }
    } catch (error) {
      console.error('Error fetching ebook:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!ebook) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Book className="mx-auto text-gray-400 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('no_ebooks')}</h3>
          <Link href="/ebooks" className="text-green-600 hover:underline">
            {tCommon('back')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Back Button */}
        <div className="flex items-center gap-4 mb-4">
          <Link
            href="/ebooks"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 text-sm"
          >
            <ArrowLeft size={16} />
            {tCommon('back')}
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-gray-600 hover:text-green-600 text-sm"
          >
            <ArrowLeft size={16} />
            Accueil
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Cover & Buy */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              {/* Cover Image */}
              <div className="relative h-96 bg-gray-200 rounded-lg mb-6">
                {ebook.coverImageUrl ? (
                  <Image
                    src={ebook.coverImageUrl}
                    alt={ebook.title}
                    fill
                    className="object-cover rounded-lg"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <Book size={96} className="text-gray-400" />
                  </div>
                )}
              </div>

              {/* Prix : barré toujours affiché et toujours supérieur au prix de vente */}
              <div className="mb-3 flex flex-wrap items-center gap-2">
                {getDisplayOriginalPrice(ebook.priceUSD, ebook.originalPriceUSD) > 0 && (
                  <span className="text-base text-gray-500 line-through decoration-2">
                    ${getDisplayOriginalPrice(ebook.priceUSD, ebook.originalPriceUSD).toFixed(2)}
                  </span>
                )}
                {ebook.priceUSD > 0 ? (
                  <span className="text-2xl font-bold text-green-600">
                    ${ebook.priceUSD.toFixed(2)}
                  </span>
                ) : (
                  <span className="text-2xl font-bold text-green-600">{t('free')}</span>
                )}
                {getDiscountPercentage(ebook.priceUSD, ebook.originalPriceUSD) > 0 && (
                  <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded">
                    -{getDiscountPercentage(ebook.priceUSD, ebook.originalPriceUSD)}%
                  </span>
                )}
              </div>

              {/* Buttons */}
              <div className="space-y-2">
                <button className="w-full bg-green-600 text-white py-2 rounded-lg text-sm font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                  <ShoppingCart size={18} />
                  {t('buy_now')}
                </button>

                {ebook.previewUrl && (
                  <button className="w-full bg-gray-100 text-gray-700 py-2 rounded-lg text-sm font-semibold hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                    <FileText size={18} />
                    {t('read_preview')}
                  </button>
                )}
              </div>

              {/* Formats */}
              <div className="mt-4 pt-4 border-t">
                <h4 className="text-sm font-semibold text-gray-900 mb-2">{t('formats')}</h4>
                <div className="flex gap-2">
                  {ebook.formats.map((format) => (
                    <span
                      key={format}
                      className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                    >
                      {format.toUpperCase()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Details */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-8">
              {/* Title & Author */}
              <div className="mb-4">
                <h1 className="text-2xl font-bold text-gray-900 mb-2">{ebook.title}</h1>
                {ebook.subtitle && (
                  <p className="text-base text-gray-600 mb-3">{ebook.subtitle}</p>
                )}
                <p className="text-sm text-gray-700">
                  {t('by_author', { author: ebook.author })}
                </p>
              </div>

              {/* Stats */}
              <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b text-sm">
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-yellow-500 fill-current" />
                  <span className="font-semibold">{typeof ebook.rating === 'number' ? ebook.rating.toFixed(1) : ebook.rating}</span>
                  <span className="text-gray-600">({ebook.reviewCount} {t('reviews')})</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Book size={16} className="text-gray-600" />
                  <span>{ebook.pages} {t('pages')}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Eye size={16} className="text-gray-600" />
                  <span>{ebook.views} {t('views')}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Download size={16} className="text-gray-600" />
                  <span>{ebook.sales} {t('sales')}</span>
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h2 className="text-lg font-bold text-gray-900 mb-3">{t('description')}</h2>
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">
                  {ebook.description}
                </p>
              </div>

              {/* Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{t('language')}</h3>
                  <p className="text-gray-700">{ebook.language}</p>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{t('published_on')}</h3>
                  <p className="text-gray-700">
                    {new Date(ebook.publishDate).toLocaleDateString()}
                  </p>
                </div>

                {ebook.isbn && (
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-2">{t('isbn')}</h3>
                    <p className="text-gray-700">{ebook.isbn}</p>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{t('file_size')}</h3>
                  <p className="text-gray-700">{ebook.fileSize} MB</p>
                </div>
              </div>

              {/* Categories */}
              {ebook.category.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">{t('categories')}</h3>
                  <div className="flex flex-wrap gap-2">
                    {ebook.category.map((cat) => (
                      <span
                        key={cat}
                        className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm"
                      >
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
