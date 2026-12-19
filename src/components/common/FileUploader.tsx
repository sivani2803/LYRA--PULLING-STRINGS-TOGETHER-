import { useRef, useState } from 'react';
import { ImagePlus, Trash2, UploadCloud } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/utils/cn';

interface FileUploaderProps {
  accept?: string;
  maxSizeMb?: number;
  value?: { fileName: string; previewUrl: string } | null;
  onChange: (file: { fileName: string; previewUrl: string; rawFile: File } | null) => void;
  uploadProgress?: number | null;
}

export function FileUploader({
  accept = 'image/png,image/jpeg,image/webp',
  maxSizeMb = 5,
  value,
  onChange,
  uploadProgress = null,
}: FileUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const handleFile = (file?: File) => {
    setError(null);
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Please select a valid PNG, JPG, or WEBP image file.');
      return;
    }
    if (file.size > maxSizeMb * 1024 * 1024) {
      setError(`Image exceeds maximum size of ${maxSizeMb} MB.`);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      onChange({
        fileName: file.name,
        previewUrl: String(reader.result || ''),
        rawFile: file,
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-3">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => handleFile(e.target.files?.[0])}
        aria-label="Upload delivery photo proof"
      />
      {!value ? (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className={cn(
            'flex w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-9 text-center transition-all',
            dragging
              ? 'border-lyra-emerald bg-lyra-emerald/10 scale-[0.995]'
              : 'border-border bg-muted/30 hover:border-lyra-emerald hover:bg-muted/60'
          )}
        >
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-lyra-emerald/12 text-lyra-emerald">
            <UploadCloud className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="text-sm font-semibold text-foreground">
            {dragging
              ? 'Drop handover photo here'
              : 'Drag & drop handover photo, or tap to browse'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            PNG, JPG, or WEBP up to {maxSizeMb} MB
          </p>
        </button>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-card">
          <div className="relative aspect-video w-full bg-muted">
            <img
              src={value.previewUrl}
              alt="Delivery handover preview"
              className="h-full w-full object-cover"
            />
          </div>
          <div className="flex items-center justify-between gap-3 p-3.5">
            <div className="flex items-center gap-2 truncate text-xs text-muted-foreground">
              <ImagePlus className="h-4 w-4 shrink-0 text-lyra-emerald" />
              <span className="truncate font-medium text-foreground">{value.fileName}</span>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange(null)}
              aria-label="Remove uploaded photo"
            >
              <Trash2 className="h-4 w-4 text-lyra-critical" />
            </Button>
          </div>
        </div>
      )}
      {uploadProgress !== null && uploadProgress > 0 && uploadProgress < 100 && (
        <div className="space-y-1">
          <Progress value={uploadProgress} />
          <p className="text-xs text-muted-foreground">Uploading... {uploadProgress}%</p>
        </div>
      )}
      {error && (
        <p className="text-xs font-medium text-lyra-critical" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
