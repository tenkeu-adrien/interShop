'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { Search, Filter, ArrowLeft, GraduationCap } from 'lucide-react';
import Link from 'next/link';
import { VideoCourse } from '@/types';
import ImageSlider from '@/components/ui/ImageSlider';
import { getDisplayOriginalPrice, getDiscountPercentage } from '@/lib/utils/price';

export default function CoursesPage() {
  const t = useTranslations('courses');
  const tCommon = useTranslations('common');

  const [courses, setCourses] = useState<VideoCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/mobile/courses');
      const data = await response.json();
      
      if (data.success) {
        setCourses(data.courses || []);
      }
    } catch (error) {
      console.error('Error fetching courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesSearch = searchTerm
      ? course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.fournisseurName.toLowerCase().includes(searchTerm.toLowerCase())
      : true;
    
    const matchesCategory = selectedCategory
      ? course.category.includes(selectedCategory)
      : true;

    const matchesLevel = selectedLevel
      ? course.level === selectedLevel
      : true;

    return matchesSearch && matchesCategory && matchesLevel;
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <input
                type="text"
                placeholder={t('search')}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none text-sm"
              >
                <option value="">{t('filter_by_category')}</option>
                <option value="Programming">Programming</option>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            {/* Level Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={16} />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none text-sm"
              >
                <option value="">{t('filter_by_level')}</option>
                <option value="beginner">{t('level_beginner')}</option>
                <option value="intermediate">{t('level_intermediate')}</option>
                <option value="advanced">{t('level_advanced')}</option>
                <option value="all-levels">{t('level_all-levels')}</option>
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
        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-12">
            <GraduationCap className="mx-auto text-gray-400 mb-2" size={40} />
            <h3 className="text-base font-semibold text-gray-700 mb-1">{t('no_courses')}</h3>
            <p className="text-xs text-gray-500">{tCommon('no_results')}</p>
          </div>
        )}

        {/* Courses List - 2 par ligne, Bannière + Titre */}
        {!loading && filteredCourses.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCourses.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group block"
                >
                  {/* Slider d'images */}
                  <div className="relative">
                    <ImageSlider
                      images={course.bannerUrls && course.bannerUrls.length > 0 ? course.bannerUrls : course.thumbnailUrl ? [course.thumbnailUrl] : []}
                      alt={course.title}
                      className="w-full h-48 md:h-56"
                      showTitle={false}
                      title={course.title}
                    />
                  </div>
                  
                  {/* Titre en dessous avec un peu d'espace */}
                  <div className="p-4">
                    <h3 className="text-base font-semibold text-gray-900 group-hover:text-green-600 transition-colors line-clamp-2 mb-2">
                      {course.title}
                    </h3>
                    
                    {/* Prix : le prix barré est toujours affiché et toujours supérieur au prix de vente */}
                    <div className="flex items-center gap-2">
                      {getDisplayOriginalPrice(course.priceUSD, course.originalPriceUSD) > 0 && (
                        <span className="text-sm text-gray-500 line-through decoration-2">
                          ${getDisplayOriginalPrice(course.priceUSD, course.originalPriceUSD).toFixed(2)}
                        </span>
                      )}
                      <span className="text-lg font-bold text-green-600">
                        ${course.priceUSD.toFixed(2)}
                      </span>
                      {getDiscountPercentage(course.priceUSD, course.originalPriceUSD) > 0 && (
                        <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded">
                          -{getDiscountPercentage(course.priceUSD, course.originalPriceUSD)}%
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Results Count */}
            <div className="mt-6 text-center text-xs text-gray-600">
              {filteredCourses.length} formation{filteredCourses.length > 1 ? 's' : ''} trouvée{filteredCourses.length > 1 ? 's' : ''}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
