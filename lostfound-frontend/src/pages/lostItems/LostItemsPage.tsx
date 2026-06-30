import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, Pencil, Trash2, Search as SearchIcon } from 'lucide-react';
import lostItemService from '../../services/lostItemService';
import { useAuth } from '../../contexts/AuthContext';
import type { LostItemResponse } from '../../types';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import { LostStatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import { formatDate } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';
import Select from '../../components/ui/Select';

const PAGE_SIZE = 8;

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'OPEN', label: 'Open' },
  { value: 'CLAIMED', label: 'Claimed' },
  { value: 'CLOSED', label: 'Closed' },
];

export default function LostItemsPage() {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  const [items, setItems] = useState<LostItemResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [deleteTarget, setDeleteTarget] = useState<LostItemResponse | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchItems = () => {
    setLoading(true);
    setError('');
    lostItemService
      .getAll()
      .then(setItems)
      .catch(() => setError('Failed to load lost items.'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchItems, []);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const matchSearch =
        !search ||
        item.title.toLowerCase().includes(search.toLowerCase()) ||
        item.category.toLowerCase().includes(search.toLowerCase()) ||
        item.locationLost.toLowerCase().includes(search.toLowerCase());
      const matchStatus = !statusFilter || item.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [items, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const canModify = (item: LostItemResponse) =>
    isAdmin || item.userEmail === user?.email;

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await lostItemService.delete(deleteTarget.id);
      addToast('Lost item deleted successfully', 'success');
      setDeleteTarget(null);
      fetchItems();
    } catch {
      addToast('Failed to delete item', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) return <LoadingSpinner text="Loading lost items…" />;
  if (error) return <ErrorState message={error} onRetry={fetchItems} />;

  return (
    <>
      <div className="space-y-5 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Lost Items</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              {filtered.length} item{filtered.length !== 1 ? 's' : ''} reported
            </p>
          </div>
          <Button
            leftIcon={<Plus className="h-4 w-4" />}
            onClick={() => navigate('/lost-items/new')}
          >
            Report Lost Item
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search by title, category or location…"
            className="flex-1"
          />
          <Select
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="sm:w-44"
          />
        </div>

        {/* Table */}
        <Card padding="none">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<SearchIcon className="h-8 w-8 text-slate-400" />}
              title="No lost items found"
              description={
                search || statusFilter
                  ? 'Try adjusting your search filters.'
                  : 'Be the first to report a lost item on campus.'
              }
              actionLabel="Report Lost Item"
              onAction={() => navigate('/lost-items/new')}
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500 uppercase tracking-wide bg-slate-50 border-b border-slate-200">
                      <th className="px-5 py-3 text-left">Item</th>
                      <th className="px-5 py-3 text-left">Category</th>
                      <th className="px-5 py-3 text-left">Location</th>
                      <th className="px-5 py-3 text-left">Date Lost</th>
                      <th className="px-5 py-3 text-left">Status</th>
                      <th className="px-5 py-3 text-left">Reporter</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5">
                          <p className="font-medium text-slate-900 max-w-[180px] truncate">
                            {item.title}
                          </p>
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">{item.category}</td>
                        <td className="px-5 py-3.5 text-slate-600 max-w-[140px] truncate">
                          {item.locationLost}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 whitespace-nowrap">
                          {formatDate(item.dateLost)}
                        </td>
                        <td className="px-5 py-3.5">
                          <LostStatusBadge status={item.status} />
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 max-w-[140px] truncate">
                          {item.userEmail}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => navigate(`/lost-items/${item.id}`)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                              aria-label="View"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {canModify(item) && (
                              <>
                                <button
                                  onClick={() => navigate(`/lost-items/${item.id}/edit`)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-amber-600 transition-colors"
                                  aria-label="Edit"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => setDeleteTarget(item)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                  aria-label="Delete"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="px-5 py-4 border-t border-slate-100">
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                  totalItems={filtered.length}
                  pageSize={PAGE_SIZE}
                />
              </div>
            </>
          )}
        </Card>
      </div>

      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDelete}
        title="Delete Lost Item"
        message={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        isLoading={isDeleting}
      />

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
