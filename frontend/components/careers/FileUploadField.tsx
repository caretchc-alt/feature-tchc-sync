"use client";

interface FileUploadFieldProps {
  id: string;
  label: string;
  accept: string;
  helperText: string;
  file: File | null;
  error?: string;
  onChange: (file: File | null) => void;
}

export default function FileUploadField({
  id,
  label,
  accept,
  helperText,
  file,
  error,
  onChange,
}: FileUploadFieldProps) {
  return (
    <div>
      <label
        htmlFor={id}
        className="mb-1.5 block text-xs font-bold uppercase tracking-[0.14em] text-ink"
      >
        {label} <span className="text-red-600">*</span>
      </label>
      <div
        className={`rounded-xl border border-dashed p-4 transition ${
          error
            ? "border-red-400 bg-red-50/40"
            : "border-line bg-cream/40 hover:border-healing"
        }`}
      >
        <input
          id={id}
          type="file"
          accept={accept}
          onChange={(e) => onChange(e.target.files?.[0] ?? null)}
          className="block w-full text-sm text-body file:mr-4 file:rounded-full file:border-0 file:bg-healing-soft file:px-4 file:py-2 file:text-xs file:font-semibold file:text-healing hover:file:bg-healing/20"
        />
        <p className="mt-2 text-xs text-body">{helperText}</p>
        {file && (
          <p className="mt-1.5 text-xs font-semibold text-healing">
            Selected: {file.name} ({(file.size / 1024 / 1024).toFixed(2)} MB)
          </p>
        )}
      </div>
      {error && <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
