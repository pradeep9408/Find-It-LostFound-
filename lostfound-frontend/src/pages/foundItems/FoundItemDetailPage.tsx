import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft, Pencil, Trash2, MapPin, Calendar,
  Tag, User, Clock, FileCheck,
} from 'lucide-react';
import foundItemService from '../../services/foundItemService';
import imageService from '../../services/imageService';
import { useAuth } from '../../contexts/AuthContext';
import type { FoundItemResponse } from '../../types';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import { FoundStatusBadge } from '../../components/ui/Badge';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import ErrorState from '../../components/ui/ErrorState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import ImageGallery from '../../components/ui/ImageGallery';
import { formatDate, formatDateTime } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';

export default function FoundItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAdmin } = useAuth();
  const { toasts, addToast, removeToast } = useToast();

  const [item, setItem] = useState<FoundItemResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  function loadItem() {
    if (!id) return;
    foundItemService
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
      await foundItemService.delete(item.id);
      addToast('Found item deleted successfully', 'success');
      setTimeout(() => navigate('/found-items'), 1000);
    } catch {
      addToast('Failed to delete item', 'error');
    } finally {
      setIsDeleting(false);
      setConfirmDelete(false);
    }
  };

  const handleDeleteImage = async (imageId: number) => {
    try {
      await imageService.deleteImage(imageId);
      addToast('Image deleted', 'success');
      loadItem();
    } catch {
      addToast('Failed to delete image', 'error');
    }
  };

  if (loading) return <LoadingSpinner text="Loading item details…" />;
  if (error || !item) return (
    <ErrorState message={error || 'Item not found.'} onRetry={() => navigate('/found-items')} />
  );

  return (
    <>
      <div className="max-w-3xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/found-items')}
          >
            Back to Found Items
          </Button>
          {canModify && (
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Pencil className="h-4 w-4" />}
                onClick={() => navigate(`/found-items/${item.id}/edit`)}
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
          {/* Title + status */}
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">{item.title}</h1>
              <p className="text-slate-500 text-sm mt-1">Found Item #{item.id}</p>
            </div>
            <FoundStatusBadge status={item.status} />
          </div>

          {/* Description */}
          <p className="mt-4 text-slate-700 leading-relaxed">{item.description}</p>

          {/* Details grid */}
          <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {[
              { icon: <Tag className="h-4 w-4" />,      label: 'Category',       value: item.category },
              { icon: <MapPin className="h-4 w-4" />,   label: 'Location Found', value: item.locationFound },
              { icon: <Calendar className="h-4 w-4" />, label: 'Date Found',     value: formatDate(item.dateFound) },
              { icon: <User className="h-4 w-4" />,     label: 'Reported By',    value: item.userEmail },
              { icon: <Clock className="h-4 w-4" />,    label: 'Reported On',    value: formatDateTime(item.createdAt) },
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

          {/* Image gallery */}
          <ImageGallery
            images={item.images ?? []}
            canDelete={!!canModify}
            onDelete={handleDeleteImage}
          />

          {/* Claim button */}
          {item.status === 'AVAILABLE' && item.userEmail !== user?.email && (
            <div className="mt-6 pt-6 border-t border-slate-100">
              <Button
                leftIcon={<FileCheck className="h-4 w-4" />}
                onClick={() => navigate('/claims/new', { state: { foundItemId: item.id } })}
              >
                Claim this Item
              </Button>
              <p className="text-xs text-slate-500 mt-2">
                Is this yours? Submit a claim with proof of ownership.
              </p>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={confirmDelete}
        onClose={() => setConfirmDelete(false)}
        onConfirm={handleDelete}
        title="Delete Found Item"
        message={`Are you sure you want to delete "${item.title}"?`}
        confirmLabel="Delete"
        isLoading={isDeleting}
      />
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
