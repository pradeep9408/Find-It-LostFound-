import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import foundItemService from '../../services/foundItemService';
import type { FoundItemRequest } from '../../types';
import Button from '../../components/ui/Button';
import Input from '../../components/ui/Input';
import Textarea from '../../components/ui/Textarea';
import Card from '../../components/ui/Card';
import LoadingSpinner from '../../components/ui/LoadingSpinner';
import { useToast } from '../../hooks/useToast';
import ToastContainer from '../../components/ui/Toast';

const CATEGORY_OPTIONS = [
  'Electronics',
  'Personal Items',
  'Books & Stationery',
  'Clothing & Accessories',
  'Keys',
  'Bags & Luggage',
  'Sports Equipment',
  'Documents & ID',
  'Other',
];

interface FormErrors {
  title?: string;
  description?: string;
  category?: string;
  locationFound?: string;
  dateFound?: string;
}

export default function FoundItemFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const navigate = useNavigate();
  const { toasts, addToast, removeToast } = useToast();

  const [form, setForm] = useState<FoundItemRequest>({
    title: '',
    description: '',
    category: '',
    locationFound: '',
    dateFound: '',
  });
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(isEdit);

  useEffect(() => {
    if (!isEdit) return;
    foundItemService
      .getById(Number(id))
      .then((item) => {
        setForm({
          title: item.title,
          description: item.description,
          category: item.category,
          locationFound: item.locationFound,
          dateFound: item.dateFound,
        });
      })
      .catch(() => addToast('Failed to load item details', 'error'))
      .finally(() => setIsFetching(false));
  }, [id]);

  function validate(): boolean {
    const errs: FormErrors = {};
    if (!form.title.trim()) errs.title = 'Title is required';
    if (!form.description.trim()) errs.description = 'Description is required';
    if (!form.category) errs.category = 'Category is required';
    if (!form.locationFound.trim()) errs.locationFound = 'Location is required';
    if (!form.dateFound) errs.dateFound = 'Date is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    try {
      if (isEdit) {
        await foundItemService.update(Number(id), form);
        addToast('Found item updated successfully', 'success');
      } else {
        await foundItemService.create(form);
        addToast('Found item reported successfully', 'success');
      }
      setTimeout(() => navigate('/found-items'), 1000);
    } catch (err: any) {
      const msg = err?.response?.data?.message ?? 'Failed to save item.';
      addToast(typeof msg === 'string' ? msg : 'Failed to save item.', 'error');
    } finally {
      setIsLoading(false);
    }
  }

  if (isFetching) return <LoadingSpinner text="Loading…" />;

  return (
    <>
      <div className="max-w-2xl mx-auto space-y-5">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeft className="h-4 w-4" />}
            onClick={() => navigate('/found-items')}
          >
            Back
          </Button>
          <div>
            <h1 className="text-xl font-bold text-slate-900">
              {isEdit ? 'Edit Found Item' : 'Report Found Item'}
            </h1>
            <p className="text-sm text-slate-500">
              {isEdit ? 'Update the details below' : 'Help return this item to its owner'}
            </p>
          </div>
        </div>

        <Card>
          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <Input
              label="Item Title"
              placeholder="e.g., iPhone 15 Pro"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              error={errors.title}
              required
            />

            <Textarea
              label="Description"
              placeholder="Describe the item in detail (color, brand, identifying features, etc.)"
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              error={errors.description}
              required
              rows={4}
            />

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-slate-700">
                  Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className={`w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900
                    focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                    transition-colors ${errors.category ? 'border-red-400' : 'border-slate-300'}`}
                >
                  <option value="">Select category</option>
                  {CATEGORY_OPTIONS.map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
                {errors.category && <p className="text-xs text-red-500">{errors.category}</p>}
              </div>

              <Input
                label="Date Found"
                type="date"
                value={form.dateFound}
                onChange={(e) => setForm((f) => ({ ...f, dateFound: e.target.value }))}
                error={errors.dateFound}
                required
                max={new Date().toISOString().split('T')[0]}
              />
            </div>

            <Input
              label="Location Found"
              placeholder="e.g., Chemistry Block Bench"
              value={form.locationFound}
              onChange={(e) => setForm((f) => ({ ...f, locationFound: e.target.value }))}
              error={errors.locationFound}
              required
            />

            <div className="flex gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/found-items')}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                isLoading={isLoading}
                leftIcon={<Save className="h-4 w-4" />}
                className="flex-1"
              >
                {isEdit ? 'Update Item' : 'Report Item'}
              </Button>
            </div>
          </form>
        </Card>
      </div>
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </>
  );
}
