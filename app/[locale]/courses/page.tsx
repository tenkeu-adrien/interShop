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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
                <option value="Programming">Programming</option>
                <option value="Web Development">Web Development</option>
                <option value="Data Science">Data Science</option>
                <option value="Design">Design</option>
                <option value="Marketing">Marketing</option>
              </select>
            </div>

            {/* Level Filter */}
            <div className="relative">
              <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <select
                value={selectedLevel}
                onChange={(e) => setSelectedLevel(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 appearance-none"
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
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
          </div>
        )}

        {/* Empty State */}
        {!loading && filteredCourses.length === 0 && (
          <div className="text-center py-16">
            <GraduationCap className="mx-auto text-gray-400 mb-3" size={48} />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('no_courses')}</h3>
            <p className="text-sm text-gray-500">{tCommon('no_results')}</p>
          </div>
        )}

        {/* Courses Grid */}
        {!loading && filteredCourses.length > 0 && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCourses.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.id}`}
                  className="bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden group"
                >
                  {/* Thumbnail */}
                  <div className="relative h-48 bg-gray-200">
                    {course.thumbnailUrl ? (
                      <Image
                        src={course.thumbnailUrl}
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
                    <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all">
                      <Play size={48} className="text-white opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>

                    {/* Featured Badge */}
                    {course.isFeatured && (
                      <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
                        {t('featured')}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-3">
                    <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-green-600 transition-colors">
                      {course.title}
                    </h3>
                    
                    <p className="text-xs text-gray-600 mb-2">
                      {t('by_instructor', { instructor: course.fournisseurName })}
                    </p>

                    {/* Stats */}
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                      <div className="flex items-center gap-1">
                        <Star size={12} className="text-yellow-500 fill-current" />
                        <span>{typeof course.rating === 'number' ? course.rating.toFixed(1) : course.rating}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Users size={12} />
                        <span>{course.enrolledStudents}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock size={12} />
                        <span>{formatDuration(course.totalDuration)}</span>
                      </div>
                    </div>

                    {/* Level Badge */}
                    <div className="mb-2">
                      <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded-full">
                        {t(`level_${course.level}`)}
                      </span>
                    </div>

                    {/* Price */}
                    <div className="flex items-center justify-between pt-2 border-t">
                      <div>
                        {course.priceUSD > 0 ? (
                          <span className="text-base font-bold text-green-600">
                            ${course.priceUSD.toFixed(2)}
                          </span>
                        ) : (
                          <span className="text-base font-bold text-green-600">{t('free')}</span>
                        )}
                      </div>
                      <span className="text-xs text-gray-600">
                        {course.videosCount} {t('lessons')}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Results Count */}
            <div className="mt-8 text-center text-gray-600">
              {filteredCourses.length} {t('no_courses').toLowerCase()}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
