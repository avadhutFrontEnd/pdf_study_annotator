import { useRef, useState } from 'react';
import { DocumentTextIcon } from '@heroicons/react/24/solid';
import { classNames } from '../utils/classNames';

type PdfDropzoneProps = {
  onFileSelect: (file: File) => void;
};

export default function PdfDropzone({ onFileSelect }: PdfDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);

  function handleFile(file: File | undefined) {
    if (!file || file.type !== 'application/pdf') return;
    onFileSelect(file);
  }

  return (
    <div className="w-full max-w-2xl">
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          handleFile(e.dataTransfer.files[0]);
        }}
        className={classNames(
          'flex justify-center rounded-lg border border-dashed px-6 py-20 transition-colors',
          dragOver
            ? 'border-indigo-400 bg-indigo-500/10'
            : 'border-white/25 bg-gray-800/60 hover:border-indigo-400/50',
        )}
      >
        <div className="text-center">
          <DocumentTextIcon aria-hidden="true" className="mx-auto size-14 text-gray-600" />
          <h2 className="mt-4 text-xl font-semibold text-white">Open your study PDF</h2>
          <div className="mt-4 flex justify-center text-sm text-gray-400">
            <label
              htmlFor="pdf-upload"
              className="relative cursor-pointer rounded-md font-semibold text-indigo-400 hover:text-indigo-300"
              onClick={(e) => e.stopPropagation()}
            >
              <span>Upload a file</span>
              <input
                ref={inputRef}
                id="pdf-upload"
                type="file"
                accept="application/pdf"
                className="sr-only"
                onChange={(e) => handleFile(e.target.files?.[0])}
              />
            </label>
            <p className="pl-1">or drag and drop</p>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-gray-500">
            Yellow = definitions · Green = examples · Blue = revisit later
            <br />
            Annotations auto-save to PostgreSQL on your machine
          </p>
        </div>
      </div>
    </div>
  );
}
