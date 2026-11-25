'use client';

import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { GraduationCap, Plus, Edit, Trash2, Eye, Users } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { getCoursesByFournisseur, deleteCourse } from '@/lib/firebase/courses';
import { VideoCourse } from '@/types';
import Image from 'next/image';

function CoursesManagementContent() {
  const { user } = useAuthStore();
  const t = useTranslations('courses');
  const tCommon = useTranslations('common');
  
  const [courses, setCourses] = useState<VideoCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadCourses();
    }
  }, [user?.id]);

  const loadCourses = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const data = await getCoursesByFournisseur(user.id);
      setCourses(data);
    } catch (error) {
      console.error('Error loading courses:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('delete_confirmation'))) return;
    
    try {
      await deleteCourse(id);
      setCourses(courses.filter(c => c.id !== id));
      alert(t('course_deleted'));
    } catch (error) {
      console.error('Error deleting course:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('my_courses')}</h1>
          <p className="text-sm text-gray-600 mt-1">Gérez vos formations vidéo</p>
        </div>
        <Link
          href="/dashboard/fournisseur/courses/new"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          {t('add_course')}
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
        </div>
      ) : courses.length === 0 ? (
        <div className="text-center py-16">
          <GraduationCap className="mx-auto text-gray-400 mb-3" size={48} />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('no_courses')}</h3>
          <p className="text-sm text-gray-500 mb-4">Commencez par créer votre première formation</p>
          <Link
            href="/dashboard/fournisseur/courses/new"
            className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
          >
            <Plus size={18} />
            {t('add_course')}
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Thumbnail</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Niveau</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Étudiants</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="relative h-14 w-20 bg-gray-200 rounded">
                      {course.thumbnailUrl ? (
                        <Image
                          src={course.thumbnailUrl}
                          alt={course.title}
                          fill
                          className="object-cover rounded"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <GraduationCap size={20} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900">{course.title}</div>
                    <div className="text-xs text-gray-500">{course.videosCount} leçons</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                      {t(`level_${course.level}`)}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                    ${course.priceUSD.toFixed(2)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 text-sm text-gray-700">
                      <Users size={16} />
                      {course.enrolledStudents}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {course.isActive ? (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                        Actif
                      </span>
                    ) : (
                      <span className="px-2 py-1 text-xs font-semibold rounded-full bg-gray-100 text-gray-800">
                        Inactif
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/courses/${course.id}`}
                        className="text-blue-600 hover:text-blue-800"
                        title="Voir"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        href={`/dashboard/fournisseur/courses/${course.id}/edit`}
                        className="text-orange-600 hover:text-orange-800"
                        title="Modifier"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(course.id)}
                        className="text-red-600 hover:text-red-800"
                        title="Supprimer"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function CoursesManagementPage() {
  return (
    <ProtectedRoute allowedRoles={['fournisseur', 'admin']}>
      <CoursesManagementContent />
    </ProtectedRoute>
  );
}
