'use client';

import { useAuthStore } from '@/store/authStore';
import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import { Book, Plus, Edit, Trash2, Eye } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { getEbooksByFournisseur, deleteEbook } from '@/lib/firebase/ebooks';
import { Ebook } from '@/types';
import Image from 'next/image';

function EbooksManagementContent() {
  const { user } = useAuthStore();
  const t = useTranslations('ebooks');
  const tCommon = useTranslations('common');
  
  const [ebooks, setEbooks] = useState<Ebook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user?.id) {
      loadEbooks();
    }
  }, [user?.id]);

  const loadEbooks = async () => {
    if (!user?.id) return;
    
    setLoading(true);
    try {
      const data = await getEbooksByFournisseur(user.id);
      setEbooks(data);
    } catch (error) {
      console.error('Error loading ebooks:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(t('delete_confirmation'))) return;
    
    try {
      await deleteEbook(id);
      setEbooks(ebooks.filter(e => e.id !== id));
      alert(t('ebook_deleted'));
    } catch (error) {
      console.error('Error deleting ebook:', error);
      alert('Erreur lors de la suppression');
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold">{t('my_ebooks')}</h1>
          <p className="text-sm text-gray-600 mt-1">Gérez vos e-books</p>
        </div>
        <Link
          href="/dashboard/fournisseur/ebooks/new"
          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2 text-sm"
        >
          <Plus size={18} />
          {t('add_ebook')}
        </Link>
      </div>

      {loading ? (
        <div className="flex justify-center py-16">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-green-600"></div>
        </div>
      ) : ebooks.length === 0 ? (
        <div className="text-center py-16">
          <Book className="mx-auto text-gray-400 mb-3" size={48} />
          <h3 className="text-lg font-semibold text-gray-700 mb-2">{t('no_ebooks')}</h3>
          <p className="text-sm text-gray-500 mb-4">Commencez par ajouter votre premier e-book</p>
          <Link
            href="/dashboard/fournisseur/ebooks/new"
            className="inline-flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 text-sm"
          >
            <Plus size={18} />
            {t('add_ebook')}
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Cover</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Titre</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Auteur</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Prix</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Ventes</th>
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {ebooks.map((ebook) => (
                <tr key={ebook.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="relative h-14 w-10 bg-gray-200 rounded">
                      {ebook.coverImageUrl ? (
                        <Image
                          src={ebook.coverImageUrl}
                          alt={ebook.title}
                          fill
                          className="object-cover rounded"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Book size={16} className="text-gray-400" />
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="text-sm font-medium text-gray-900">{ebook.title}</div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{ebook.author}</td>
                  <td className="px-4 py-3 text-sm font-semibold text-gray-900">
                    ${ebook.priceUSD.toFixed(2)}
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-700">{ebook.sales}</td>
                  <td className="px-4 py-3">
                    {ebook.isActive ? (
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
                        href={`/ebooks/${ebook.id}`}
                        className="text-blue-600 hover:text-blue-800"
                        title="Voir"
                      >
                        <Eye size={18} />
                      </Link>
                      <Link
                        href={`/dashboard/fournisseur/ebooks/${ebook.id}/edit`}
                        className="text-orange-600 hover:text-orange-800"
                        title="Modifier"
                      >
                        <Edit size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(ebook.id)}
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

export default function EbooksManagementPage() {
  return (
    <ProtectedRoute allowedRoles={['fournisseur', 'admin']}>
      <EbooksManagementContent />
    </ProtectedRoute>
  );
}
