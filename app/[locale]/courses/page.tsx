'use client';

import { useEffect, useState } from 'react';
import { useTranslations } from 'next-intl';
import { GraduationCap, Star, Users, Clock, Search, Filter, Play, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { VideoCourse } from '@/types';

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

  const formatDuration = (duration: { hours: number; minutes: number }) => {
    if (duration.hours > 0) {
      return `${duration.hours}h ${duration.minutes}m`;
    }
    return `${duration.minutes}m`;
  };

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
                <option value="all-levels">{t('level_all')}</option>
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

        {/* Courses Grid - Format Bannière (1 colonne, large) */}
        {!loading && filteredCourses.length > 0 && (
          <>
            <div className="grid grid-cols-1 gap-4">
              {filteredCourses.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow overflow-hidden group flex flex-col md:flex-row"
                >
                  {/* Bannière horizontale */}
                  <div className="relative w-full md:w-2/5 h-48 md:h-auto bg-gray-200 overflow-hidden">
                    {course.bannerUrl || course.thumbnailUrl ? (
                      <Image
                        src={course.bannerUrl || course.thumbnailUrl}
                        alt={course.title}
                        fill
                        className="object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <GraduationCap size={64} className="text-gray-400" />
                      </div>
                    )}
                    
                    {/* Play Icon Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all">
                      <div className="bg-white rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity transform group-hover:scale-110">
                        <Play size={24} className="text-green-600 fill-current" />
                      </div>
                    </div>

                    {/* Featured Badge */}
                    {course.isFeatured && (
                      <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-semibold flex items-center gap-1">
                        <Star size={12} className="fill-current" />
                        {t('featured')}
                      </div>
                    )}

                    {/* Duration Badge */}
                    <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs font-medium backdrop-blur-sm">
                      <Clock size={12} className="inline mr-1" />
                      {formatDuration(course.totalDuration)}
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <h2 className="text-base font-bold text-gray-900 mb-1 group-hover:text-green-600 transition-colors line-clamp-2">
                          {course.title}
                        </h2>
                        <p className="text-xs text-gray-600 mb-2 line-clamp-2">{course.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-xl font-bold text-green-600">
                          ${course.priceUSD}
                        </div>
                      </div>
                    </div>

                    {/* Instructor */}
                    <div className="flex items-center gap-2 text-xs text-gray-700 mb-3">
                      <GraduationCap size={14} className="text-green-600" />
                      <span>Par <span className="font-medium">{course.fournisseurName}</span></span>
                      {course.fournisseurVerified && (
                        <span className="text-green-600" title="Vérifié">✓</span>
                      )}
                    </div>

                    {/* Stats */}
                    <div className="flex items-center gap-4 text-xs text-gray-600 mb-3">
                      <div className="flex items-center gap-1">
                        <Star size={14} className="text-yellow-500 fill-current" />
                        <span className="font-semibold">{typeof course.rating === 'number' ? course.rating.toFixed(1) : course.rating}</span>
                        <span className="text-gray-400">({course.reviewCount})</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={14} className="text-gray-400" />
                        <span>{course.enrolledStudents}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Play size={14} className="text-gray-400" />
                        <span>{course.videosCount} leçons</span>
                      </div>
                    </div>

                    {/* Level Badge */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full font-medium">
                        {t(`level_${course.level}`)}
                      </span>
                      {course.language === 'fr' && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          🇫🇷 FR
                        </span>
                      )}
                      {course.language === 'en' && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          🇬🇧 EN
                        </span>
                      )}
                      {course.hasCertificate && (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full">
                          📜 Certificat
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
