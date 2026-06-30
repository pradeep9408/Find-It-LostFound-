import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import claimService from '../../services/claimService';
import type { ClaimRequestDto } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Card from '../../components/ui/Card';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';

interface LocationState {
  lostItemId?: number;
  foundItemId?: number;
}

interface FormErrors {
  description?: string;
  itemId?: string;
}

export default function SubmitClaimPage() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const locationState = state as LocationState | null;
  const { toasts, addToast, removeToast } = useToast();

  const [claimType, setClaimType] = useState<'lost' | 'found'>(
    locationState?.foundItemId ? 'found' : 'lost'
  );
  const [itemId, setItemId] = useState<string>(
    String(locationState?.lostItemId ?? locationState?.foundItemId ?? '')
  );
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!itemId || isNaN(Number(itemId)) || Number(itemId) <= 0) {
      errs.itemId = 'A valid item ID is required';
    }
    if (!description.trim()) errs.description = 'Proof / description is required';
    else if (description.trim().length < 10)
      errs.description = 'Please provide more detail (at least 10 characters)';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);

    const payload: ClaimRequestDto = {
      lostItemId: claimType === 'lost' ? Number(itemId) : null,
      foundItemId: claimType === 'found' ? Number(itemId) : null,
      description: description.trim(),
    };

    try {
      await claimService.submitClaim(payload);
      addToast('Claim submitted successfully!', 'success');
      setTimeout(() => navigate('/claims'), 1200);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to submit claim.';
      addToast(typeof msg === 'string' ? msg : 'Failed to submit claim.', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/claims')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Submit a Claim</h1>
            <p className="text-sm text-slate-500">Provide proof of ownership to claim an item</p>
          </div>
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Claim type toggle */}
            <div>
              <label className="text-sm font-medium text-slate-700 mb-2 block">
                I'm claiming a
              </label>
              <div className="flex rounded-lg border border-slate-300 overflow-hidden w-fit">
                {(['lost', 'found'] as const).map((type) => (
                  <button
                    key={type}
                    type="button"
                    onClick={() => { setClaimType(type); setItemId(''); }}
                    className={[
                      'px-5 py-2 text-sm font-medium transition-colors',
                      claimType === type
                        ? 'bg-blue-600 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50',
                    ].join(' ')}
                  >
                    {type === 'lost' ? 'Lost Item' : 'Found Item'}
                  </button>
                ))}
              </div>
            </div>

            <Input
              label={claimType === 'lost' ? 'Lost Item ID' : 'Found Item ID'}
              type="number"
              placeholder="Enter the item ID"
              value={itemId}
              onChange={(e) => setItemId(e.target.value)}
              error={errors.itemId}
              required
              min={1}
            />

            <Textarea
              label="Proof of Ownership"
              placeholder="Describe specific details that prove this item is yours (unique markings, contents, photos, etc.)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              error={errors.description}
              required
              rows={5}
            />

            <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3">
              <p className="text-sm text-amber-700">
                <strong>Note:</strong> Your claim will be reviewed by an admin. Provide as much
                detail as possible to speed up the process.
              </p>
            </div>

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/claims')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={isLoading}
                leftIcon={<Send className="h-4 w-4" />}
                className="flex-1"
              >
                Submit Claim
              </Button>
            </div>
          </form>
        </Card>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
