import React, { useRef, useState } from 'react';
import { ImagePlus, X, ZoomIn, AlertCircle } from 'lucide-react';

const MAX_IMAGES = 3;
const MAX_SIZE_MB = 5;
const MAX_SIZE_BYTES = MAX_SIZE_MB * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

export interface SelectedImage {
  file: File;
  previewUrl: string;
}

interface ImageUploaderProps {
  images: SelectedImage[];
  onChange: (images: SelectedImage[]) => void;
  /** Images already saved (for edit mode — counted toward the 3 limit) */
  existingCount?: number;
  disabled?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ImageUploader({
  images,
  onChange,
  existingCount = 0,
  disabled = false,
}: ImageUploaderProps) {
  const galleryRef = useRef<HTMLInputElement>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);
  const [error, setError] = useState('');

  const totalCount  = existingCount + images.length;
  const slotsLeft   = MAX_IMAGES - totalCount;
  const canAddMore  = slotsLeft > 0 && !disabled;

  function validateAndAdd(files: FileList | null) {
    if (!files || files.length === 0) return;
    setError('');

    const incoming = Array.from(files);

    if (incoming.length > slotsLeft) {
      setError(`You can only add ${slotsLeft} more image(s). Maximum is ${MAX_IMAGES}.`);
      return;
    }

    const validFiles: SelectedImage[] = [];
    for (const file of incoming) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        setError(`"${file.name}" is not a supported format. Use JPG, PNG or WEBP.`);
        return;
      }
      if (file.size > MAX_SIZE_BYTES) {
        setError(`"${file.name}" exceeds the ${MAX_SIZE_MB} MB limit.`);
        return;
      }
      validFiles.push({ file, previewUrl: URL.createObjectURL(file) });
    }

    onChange([...images, ...validFiles]);
  }

  function removeImage(index: number) {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
    setError('');
  }

  return (
    <div className="space-y-3">
      {/* Counter */}
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-slate-700">
          Images{' '}
          <span className="font-normal text-slate-400">(optional, max {MAX_IMAGES})</span>
        </label>
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
          totalCount >= MAX_IMAGES
            ? 'bg-amber-100 text-amber-700'
            : 'bg-slate-100 text-slate-500'
        }`}>
          {totalCount} / {MAX_IMAGES}
        </span>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
          <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
          {error}
        </div>
      )}

      {/* Previews */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-3">
          {images.map((img, i) => (
            <div key={i} className="relative group rounded-xl overflow-hidden bg-slate-100 aspect-square border border-slate-200">
              <img
                src={img.previewUrl}
                alt={img.file.name}
                className="w-full h-full object-cover"
              />
              {/* Overlay actions */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setLightbox(img.previewUrl)}
                  className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 text-white transition-colors"
                  aria-label="View full image"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                {!disabled && (
                  <button
                    type="button"
                    onClick={() => removeImage(i)}
                    className="p-1.5 rounded-lg bg-white/20 hover:bg-red-500/80 text-white transition-colors"
                    aria-label="Remove image"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
              {/* File info */}
              <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                <p className="text-white text-xs truncate">{img.file.name}</p>
                <p className="text-white/70 text-xs">{formatBytes(img.file.size)}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add button */}
      {canAddMore && (
        <div>
          {/* Gallery / file picker */}
          <button
            type="button"
            onClick={() => galleryRef.current?.click()}
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-slate-700
              text-sm font-medium hover:bg-slate-50 active:bg-slate-100 transition-colors w-full justify-center"
          >
            <ImagePlus className="h-4 w-4" />
            Choose Images
          </button>

          {/* Hidden file input */}
          <input
            ref={galleryRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png,image/webp"
            multiple
            className="hidden"
            onChange={(e) => validateAndAdd(e.target.files)}
          />
        </div>
      )}

      {totalCount >= MAX_IMAGES && (
        <p className="text-xs text-amber-600 text-center">
          Maximum of {MAX_IMAGES} images reached.
        </p>
      )}

      {/* Lightbox */}
      {lightbox && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
          <img
            src={lightbox}
            alt="Full preview"
            className="max-w-full max-h-[90vh] rounded-xl object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
