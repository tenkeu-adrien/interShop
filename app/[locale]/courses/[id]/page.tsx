'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { useTranslations } from 'next-intl';
import {
  GraduationCap,
  Star,
  Users,
  Clock,
  PlayCircle,
  CheckCircle,
  FileText,
  Award,
  ArrowLeft,
  Book,
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { VideoCourse, CourseChapter } from '@/types';
import { getDisplayOriginalPrice, getDiscountPercentage } from '@/lib/utils/price';

export default function CourseDetailPage() {
  const params = useParams();
  const courseId = params.id as string;
  
  const t = useTranslations('courses');
  const tCommon = useTranslations('common');

  const [course, setCourse] = useState<VideoCourse | null>(null);
  const [chapters, setChapters] = useState<CourseChapter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (courseId) {
      fetchCourse();
      fetchChapters();
    }
  }, [courseId]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/mobile/courses/${courseId}`);
      const data = await response.json();
      
      if (data.success) {
        setCourse(data.course);
      }
    } catch (error) {
      console.error('Error fetching course:', error);
    }
  };

  const fetchChapters = async () => {
    try {
      const response = await fetch(`/api/mobile/courses/${courseId}/chapters`);
      const data = await response.json();
      
      if (data.success) {
        setChapters(data.chapters || []);
      }
    } catch (error) {
      console.error('Error fetching chapters:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDuration = (duration: { hours: number; minutes: number }) => {
    if (duration.hours > 0) {
      return `${duration.hours}h ${duration.minutes}m`;
    }
    return `${duration.minutes}m`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <GraduationCap className="mx-auto text-gray-400 mb-4" size={64} />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">{t('no_courses')}</h3>
          <Link href="/courses" className="text-green-600 hover:underline">
            {tCommon('back')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-gray-900 to-gray-800 text-white">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center gap-4 mb-4">
            <Link
              href="/courses"
              className="inline-flex items-center gap-2 text-gray-300 hover:text-white text-sm"
            >
              <ArrowLeft size={16} />
              {tCommon('back')}
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-2 text-gray-300 hover:text-white text-sm"
            >
              <ArrowLeft size={16} />
              Accueil
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left: Info */}
            <div className="lg:col-span-2">
              <div className="mb-3">
                <span className="px-2 py-1 bg-green-600 text-white text-xs rounded-full">
                  {t(`level_${course.level}`)}
                </span>
              </div>

              <h1 className="text-2xl font-bold mb-3">{course.title}</h1>
              {course.subtitle && (
                <p className="text-base text-gray-300 mb-4">{course.subtitle}</p>
              )}
              
              <p className="text-sm text-gray-300 mb-4">{course.description}</p>

              {/* Stats */}
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Star size={16} className="text-yellow-500 fill-current" />
                  <span className="font-semibold">{typeof course.rating === 'number' ? course.rating.toFixed(1) : course.rating}</span>
                  <span className="text-gray-400">({course.reviewCount})</span>
                </div>
                
                <div className="flex items-center gap-2">
                  <Users size={16} />
                  <span>{course.enrolledStudents} {t('students')}</span>
                </div>

                <div className="flex items-center gap-2">
                  <Clock size={16} />
                  <span>{formatDuration(course.totalDuration)}</span>
                </div>

                <div className="flex items-center gap-2">
                  <PlayCircle size={16} />
                  <span>{course.videosCount} {t('lessons')}</span>
                </div>
              </div>
            </div>

            {/* Right: Thumbnail & CTA */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-lg overflow-hidden shadow-lg">
                <div className="relative h-40 bg-gray-200">
                  {course.thumbnailUrl ? (
                    <Image
                      src={course.thumbnailUrl}
                      alt={course.title}
                      fill
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <GraduationCap size={48} className="text-gray-400" />
                    </div>
                  )}
                </div>
                
                <div className="p-4">
                  {/* Prix : barré toujours affiché et toujours supérieur au prix de vente */}
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {getDisplayOriginalPrice(course.priceUSD, course.originalPriceUSD) > 0 && (
                      <span className="text-base text-gray-500 line-through decoration-2">
                        ${getDisplayOriginalPrice(course.priceUSD, course.originalPriceUSD).toFixed(2)}
                      </span>
                    )}
                    <span className="text-2xl font-bold text-green-600">
                      {course.priceUSD > 0 ? `$${course.priceUSD.toFixed(2)}` : t('free')}
                    </span>
                    {getDiscountPercentage(course.priceUSD, course.originalPriceUSD) > 0 && (
                      <span className="text-xs font-semibold text-red-500 bg-red-50 px-2 py-0.5 rounded">
                        -{getDiscountPercentage(course.priceUSD, course.originalPriceUSD)}%
                      </span>
                    )}
                  </div>
                  
                  <button className="w-full bg-green-600 text-white py-2 text-sm rounded-lg font-semibold hover:bg-green-700 transition-colors mb-2">
                    {t('enroll_now')}
                  </button>

                  {course.trailerUrl && (
                    <button className="w-full bg-gray-100 text-gray-700 py-2 text-sm rounded-lg font-semibold hover:bg-gray-200 transition-colors">
                      {t('watch_trailer')}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* What You'll Learn */}
            {course.learningObjectives && course.learningObjectives.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h2 className="text-lg font-bold text-gray-900 mb-3">
                  {t('what_you_will_learn')}
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {course.learningObjectives.map((objective, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <CheckCircle size={16} className="text-green-600 flex-shrink-0 mt-0.5" />
                      <span className="text-sm text-gray-700">{objective}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Course Content */}
            {chapters.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-5">
                <h2 className="text-lg font-bold text-gray-900 mb-3">{t('course_content')}</h2>
                <p className="text-sm text-gray-600 mb-4">
                  {chapters.length} {t('chapters')} • {course.videosCount} {t('lessons')} • {formatDuration(course.totalDuration)}
                </p>

                <div className="space-y-3">
                  {chapters.map((chapter, index) => (
                    <div key={chapter.id} className="border border-gray-200 rounded-lg">
                      <div className="p-3 bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Book size={16} className="text-gray-600" />
                            <div>
                              <h3 className="text-sm font-semibold text-gray-900">
                                {index + 1}. {chapter.title}
                              </h3>
                              {chapter.description && (
                                <p className="text-xs text-gray-600 mt-1">{chapter.description}</p>
                              )}
                            </div>
                          </div>
                          <div className="text-xs text-gray-600">
                            {chapter.lessons.length} {t('lessons')} • {formatDuration(chapter.duration)}
                          </div>
                        </div>
                      </div>

                      {/* Lessons */}
                      <div className="divide-y">
                        {chapter.lessons.map((lesson, lessonIndex) => (
                          <div key={lesson.id} className="p-3 hover:bg-gray-50">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <PlayCircle size={14} className="text-gray-400" />
                                <span className="text-sm text-gray-700">{lesson.title}</span>
                                {lesson.isFree && (
                                  <span className="px-2 py-0.5 bg-green-100 text-green-700 text-xs rounded">
                                    {t('preview')}
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-gray-500">
                                {formatDuration(lesson.duration)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Requirements */}
            {course.requirements && course.requirements.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('requirements')}</h2>
                <ul className="list-disc list-inside space-y-2">
                  {course.requirements.map((req, index) => (
                    <li key={index} className="text-gray-700">{req}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Target Audience */}
            {course.targetAudience && course.targetAudience.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">{t('target_audience')}</h2>
                <ul className="list-disc list-inside space-y-2">
                  {course.targetAudience.map((audience, index) => (
                    <li key={index} className="text-gray-700">{audience}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-4">
              <h3 className="font-semibold text-gray-900 mb-4">{t('course_details')}</h3>
              
              <div className="space-y-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">{t('instructor')}</div>
                  <div className="font-medium text-gray-900">{course.fournisseurName}</div>
                </div>

                <div>
                  <div className="text-sm text-gray-600 mb-1">{t('language')}</div>
                  <div className="font-medium text-gray-900">{course.language}</div>
                </div>

                {course.hasCertificate && (
                  <div className="flex items-center gap-2 text-green-600">
                    <Award size={20} />
                    <span className="font-medium">{t('certificate_available')}</span>
                  </div>
                )}

                {course.hasDownloadableResources && (
                  <div className="flex items-center gap-2 text-green-600">
                    <FileText size={20} />
                    <span className="font-medium">{t('downloadable_resources')}</span>
                  </div>
                )}

                {/* Categories */}
                {course.category.length > 0 && (
                  <div>
                    <div className="text-sm text-gray-600 mb-2">{t('categories')}</div>
                    <div className="flex flex-wrap gap-2">
                      {course.category.map((cat) => (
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
    </div>
  );
}
