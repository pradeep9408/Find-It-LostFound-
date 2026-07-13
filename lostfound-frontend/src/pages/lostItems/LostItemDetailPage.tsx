import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, MapPin, Calendar,
  Tag, User, Clock, FileCheck,
} from 'lucide-react';
import lostItemService from '../../services/lostItemService';
import imageService from '../../services/imageService';
import { useAuth } from '../../contexts/AuthContext';
import type { LostItemResponse } from '../../types';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { LostStatusBadge } from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ImageGallery from '../../components/ui/ImageGallery';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';

export default function LostItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { toasts, addToast, removeToast } = useToast();

  const [item, setItem] = useState<LostItemResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function loadItem() {
    if (!id) return;
    lostItemService
      .getById(Number(id))
      .then(setItem)
      .catch(() => setError('Item not found or could not be loaded.'))
      .finally(() => setLoading(false));
  }

  useEffect(loadItem, [id]);

  const canModify = item && (isAdmin || item.userEmail === user?.email);

  const handleDelete = async () => {
    if (!item) return;
    setIsDeleting(true);
    try {
      await lostItemService.delete(item.id);
      addToast('Lost item deleted successfully', 'success');
      setTimeout(() => navigate('/lost-items'), 1000);
    } catch {
      addToast('Failed to delete item', 'error');
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading item details…" />;
  if (error || !item) return <ErrorState message={error || 'Item not found.'} onRetry={() => navigate('/lost-items')} />;

  return (
    <>
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/lost-items')}
          >
            Back to Lost Items
          </Button>
          {canModify && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Pencil className="h-4 w-4" />}
                onClick={() => navigate(`/lost-items/${item.id}/edit`)}
              >
                Edit
              </Button>
              <Button
                variant="danger"
                size="sm"
                leftIcon={<Trash2 className="h-4 w-4" />}
                onClick={() => setConfirmDelete(true)}
              >
                Delete
              </Button>
            </div>
          )}
        </div>

        <Card>
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>
              <p className="text-slate-500 text-sm mt-1">Lost Item #{item.id}</p>
            </div>
            <LostStatusBadge status={item.status} />
          </div>

          <p className="mt-4 text-slate-700 leading-relaxed">{item.description}</p>

          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { icon: <Tag className="h-4 w-4" />, label: 'Category', value: item.category },
              { icon: <MapPin className="h-4 w-4" />, label: 'Location Lost', value: item.locationLost },
              { icon: <Calendar className="h-4 w-4" />, label: 'Date Lost', value: formatDate(item.dateLost) },
              { icon: <User className="h-4 w-4" />, label: 'Reported By', value: item.userEmail },
              { icon: <Clock className="h-4 w-4" />, label: 'Reported On', value: formatDateTime(item.createdAt) },
              ...(item.updatedAt !== item.createdAt
                ? [{ icon: <Clock className="h-4 w-4" />, label: 'Updated', value: formatDateTime(item.updatedAt) }]
                : []),
            ].map((detail) => (
              <div key={detail.label} className="flex flex-col gap-1">
                <div className="flex items-center gap-1.5 text-slate-500">
                  {detail.icon}
                  <span className="text-xs font-medium uppercase tracking-wide">{detail.label}</span>
                </div>
                <p className="text-sm text-slate-900 font-medium">{detail.value}</p>
              </div>
            ))}
          </div>

          {/* Image Gallery */}
          <ImageGallery
            images={item.images ?? []}
            canDelete={!!canModify}
            onDelete={async (imageId) => {
              try {
                await imageService.deleteImage(imageId);
                addToast('Image deleted', 'success');
                loadItem();
              } catch {
                addToast('Failed to delete image', 'error');
              }
            }}
          />

          {item.status === 'OPEN' && item.userEmail !== user?.email && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <Button
                leftIcon={<FileCheck className="h-4 w-4" />}
                onClick={() => navigate('/claims/new', { state: { lostItemId: item.id } })}
              >
                Submit a Claim
              </Button>
              <p className="text-xs text-slate-500 mt-2">
                Believe this belongs to you? Submit a claim with proof of ownership.
              </p>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete Lost Item"
        message={`Are you sure you want to delete "${item.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
      />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
