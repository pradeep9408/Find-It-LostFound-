import React, { useState } from 'react';
import { CheckCircle, XCircle, User, Hash, AlignLeft, Calendar } from 'lucide-react';
import type { ClaimResponseDto } from '../../types';
import Modal from '../../components/ui/Modal';
import Button from '../../components/ui/Button';
import { ClaimStatusBadge } from '../../components/ui/Badge';
import { formatDateTime } from '../../utils/formatters';

interface ClaimDetailModalProps {
  claim: ClaimResponseDto;
  isAdmin: boolean;
  onClose: () => void;
  onApprove: (id: number) => Promise<void>;
  onReject: (id: number) => Promise<void>;
}

export default function ClaimDetailModal({
  claim,
  isAdmin,
  onClose,
  onApprove,
  onReject,
}: ClaimDetailModalProps) {
  const [approving, setApproving] = useState(false);
  const [rejecting, setRejecting] = useState(false);

  const handleApprove = async () => {
    setApproving(true);
    try {
      await onApprove(claim.id);
    } finally {
      setApproving(false);
    }
  };

  const handleReject = async () => {
    setRejecting(true);
    try {
      await onReject(claim.id);
    } finally {
      setRejecting(false);
    }
  };

  return (
    <Modal isOpen title={`Claim #${claim.id}`} onClose={onClose} size="md">
      <div className="space-y-4">
        {/* Status row */}
        <div className="flex items-center justify-between py-2 px-3 bg-slate-50 rounded-lg">
          <span className="text-sm font-medium text-slate-500">Current Status</span>
          <ClaimStatusBadge status={claim.status} />
        </div>

        {/* Details */}
        <div className="space-y-3 divide-y divide-slate-100">
          {[
            {
              icon: <User className="h-4 w-4" />,
              label: 'Claimant',
              value: claim.claimantEmail,
            },
            {
              icon: <Hash className="h-4 w-4" />,
              label: 'Item',
              value: claim.lostItemId
                ? `Lost Item #${claim.lostItemId}`
                : `Found Item #${claim.foundItemId}`,
            },
            {
              icon: <Calendar className="h-4 w-4" />,
              label: 'Submitted',
              value: formatDateTime(claim.createdAt),
            },
          ].map((row) => (
            <div key={row.label} className="flex items-start gap-3 pt-3 first:pt-0">
              <span className="text-slate-400 shrink-0 mt-0.5">{row.icon}</span>
              <div>
                <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                  {row.label}
                </p>
                <p className="text-sm text-slate-900 mt-0.5">{row.value}</p>
              </div>
            </div>
          ))}

          {/* Proof / Description */}
          <div className="flex items-start gap-3 pt-3">
            <span className="text-slate-400 shrink-0 mt-0.5">
              <AlignLeft className="h-4 w-4" />
            </span>
            <div className="flex-1">
              <p className="text-xs text-slate-500 font-medium uppercase tracking-wide">
                Proof of Ownership
              </p>
              <p className="text-sm text-slate-900 whitespace-pre-wrap leading-relaxed mt-1 bg-slate-50 rounded-lg p-3 border border-slate-200">
                {claim.description}
              </p>
            </div>
          </div>
        </div>

        {/* Admin approve / reject actions */}
        {isAdmin && claim.status === 'PENDING' && (
          <div className="pt-2 border-t border-slate-200">
            <p className="text-xs text-slate-500 font-medium mb-3">Admin Actions</p>
            <div className="flex gap-3">
              <Button
                variant="danger"
                size="md"
                leftIcon={<XCircle className="h-4 w-4" />}
                onClick={handleReject}
                isLoading={rejecting}
                disabled={approving}
                className="flex-1"
              >
                Reject Claim
              </Button>
              <Button
                variant="primary"
                size="md"
                leftIcon={<CheckCircle className="h-4 w-4" />}
                onClick={handleApprove}
                isLoading={approving}
                disabled={rejecting}
                className="flex-1"
              >
                Approve Claim
              </Button>
            </div>
          </div>
        )}

        {/* Show final verdict for non-pending claims */}
        {isAdmin && claim.status !== 'PENDING' && (
          <div
            className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium ${
              claim.status === 'APPROVED'
                ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                : 'bg-red-50 text-red-700 border border-red-200'
            }`}
          >
            {claim.status === 'APPROVED' ? (
              <CheckCircle className="h-4 w-4 shrink-0" />
            ) : (
              <XCircle className="h-4 w-4 shrink-0" />
            )}
            This claim has been {claim.status.toLowerCase()}.
          </div>
        )}
      </div>
    </Modal>
  );
}
