import React, { useEffect, useState, useMemo } from 'react';
import { CheckCircle, XCircle, Eye, ClipboardList } from 'lucide-react';
import claimService from '../../services/claimService';
import type { ClaimResponseDto } from '../../types';
import Card from '../../components/ui/Card';
import SearchBar from '../../components/ui/SearchBar';
import { ClaimStatusBadge } from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import { formatDateTime } from '../../utils/formatters';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';
import { StatCard } from '../../components/ui/Card';
import Select from '../../components/ui/Select';
import ClaimDetailModal from '../claims/ClaimDetailModal';

const PAGE_SIZE = 10;

const STATUS_OPTIONS = [
  { value: '', label: 'All Statuses' },
  { value: 'PENDING', label: 'Pending' },
  { value: 'APPROVED', label: 'Approved' },
  { value: 'REJECTED', label: 'Rejected' },
];

export default function AdminClaimsPage() {
  const { toasts, addToast, removeToast } = useToast();

  const [claims, setClaims] = useState<ClaimResponseDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [selectedClaim, setSelectedClaim] = useState<ClaimResponseDto | null>(null);

  const fetchClaims = () => {
    setLoading(true);
    setError('');
    claimService
      .getClaims()
      .then(setClaims)
      .catch(() => setError('Failed to load claims.'))
      .finally(() => setLoading(false));
  };

  useEffect(fetchClaims, []);

  const filtered = useMemo(() => {
    return claims.filter((c) => {
      const matchSearch =
        !search ||
        c.claimantEmail.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase()) ||
        String(c.id).includes(search);
      const matchStatus = !statusFilter || c.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [claims, search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const pending = claims.filter((c) => c.status === 'PENDING').length;
  const approved = claims.filter((c) => c.status === 'APPROVED').length;
  const rejected = claims.filter((c) => c.status === 'REJECTED').length;

  const handleApprove = async (id: number): Promise<void> => {
    try {
      await claimService.approveClaim(id);
      addToast('Claim approved', 'success');
      fetchClaims();
      setSelectedClaim(null);
    } catch {
      addToast('Failed to approve claim', 'error');
    }
  };

  const handleReject = async (id: number): Promise<void> => {
    try {
      await claimService.rejectClaim(id);
      addToast('Claim rejected', 'info');
      fetchClaims();
      setSelectedClaim(null);
    } catch {
      addToast('Failed to reject claim', 'error');
    }
  };

  if (loading) return <LoadingSpinner text="Loading claims…" />;
  if (error) return <ErrorState message={error} onRetry={fetchClaims} />;

  return (
    <>
      <div className="space-y-5 max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Claim Management</h1>
          <p className="text-sm text-slate-500 mt-0.5">Review and manage all submitted claims</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          <StatCard title="Pending" value={pending} icon={<ClipboardList className="h-5 w-5" />} color="amber" />
          <StatCard title="Approved" value={approved} icon={<CheckCircle className="h-5 w-5" />} color="green" />
          <StatCard title="Rejected" value={rejected} icon={<XCircle className="h-5 w-5" />} color="red" />
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <SearchBar
            value={search}
            onChange={(v) => { setSearch(v); setPage(1); }}
            placeholder="Search by claimant or description…"
            className="flex-1"
          />
          <Select
            options={STATUS_OPTIONS}
            value={statusFilter}
            onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
            className="sm:w-44"
          />
        </div>

        <Card padding="none">
          {paginated.length === 0 ? (
            <EmptyState
              icon={<ClipboardList className="h-8 w-8 text-slate-400" />}
              title="No claims found"
              description="Try adjusting your filters."
            />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-xs font-medium text-slate-500 uppercase tracking-wide bg-slate-50 border-b border-slate-200">
                      <th className="px-5 py-3 text-left">ID</th>
                      <th className="px-5 py-3 text-left">Claimant</th>
                      <th className="px-5 py-3 text-left">Item</th>
                      <th className="px-5 py-3 text-left">Description</th>
                      <th className="px-5 py-3 text-left">Status</th>
                      <th className="px-5 py-3 text-left">Date</th>
                      <th className="px-5 py-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {paginated.map((claim) => (
                      <tr key={claim.id} className="hover:bg-slate-50 transition-colors">
                        <td className="px-5 py-3.5 font-medium text-slate-900">#{claim.id}</td>
                        <td className="px-5 py-3.5 text-slate-600 max-w-[140px] truncate">
                          {claim.claimantEmail}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600">
                          {claim.lostItemId ? `Lost #${claim.lostItemId}` : `Found #${claim.foundItemId}`}
                        </td>
                        <td className="px-5 py-3.5 text-slate-600 max-w-[200px] truncate">
                          {claim.description}
                        </td>
                        <td className="px-5 py-3.5">
                          <ClaimStatusBadge status={claim.status} />
                        </td>
                        <td className="px-5 py-3.5 text-slate-500 whitespace-nowrap">
                          {formatDateTime(claim.createdAt)}
                        </td>
                        <td className="px-5 py-3.5">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => setSelectedClaim(claim)}
                              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-blue-600 transition-colors"
                              aria-label="View claim"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            {claim.status === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handleApprove(claim.id)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                                  aria-label="Approve"
                                  title="Approve claim"
                                >
                                  <CheckCircle className="h-4 w-4" />
                                </button>
                                <button
                                  onClick={() => handleReject(claim.id)}
                                  className="p-1.5 rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                                  aria-label="Reject"
                                  title="Reject claim"
                                >
                                  <XCircle className="h-4 w-4" />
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

      {selectedClaim && (
        <ClaimDetailModal
          claim={selectedClaim}
          isAdmin
          onClose={() => setSelectedClaim(null)}
          onApprove={handleApprove}
          onReject={handleReject}
        />
      )}

      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
