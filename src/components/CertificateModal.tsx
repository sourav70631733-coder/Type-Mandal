import React, { useEffect, useRef, useState } from 'react';
import { Check, Download, FileText, Image as ImageIcon, X } from 'lucide-react';
import type { CertificateData } from '../types/typing';
import {
  downloadCertificatePdf,
  downloadCertificatePng,
  renderCertificateCanvas,
} from '../lib/certificate';

interface CertificateModalProps {
  data: CertificateData;
  onClose: () => void;
}

export const CertificateModal: React.FC<CertificateModalProps> = ({
  data,
  onClose,
}) => {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadedFormat, setDownloadedFormat] = useState<'png' | 'pdf' | null>(null);
  const [busyFormat, setBusyFormat] = useState<'png' | 'pdf' | null>(null);

  useEffect(() => {
    const offscreen = renderCertificateCanvas(data);
    const target = previewCanvasRef.current;
    if (!target) return;
    target.width = offscreen.width;
    target.height = offscreen.height;
    const ctx = target.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, target.width, target.height);
      ctx.drawImage(offscreen, 0, 0);
    }
  }, [data]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  const handleDownloadPng = async () => {
    setBusyFormat('png');
    try {
      await downloadCertificatePng(data);
      setDownloadedFormat('png');
      window.setTimeout(() => setDownloadedFormat(null), 2600);
    } finally {
      setBusyFormat(null);
    }
  };

  const handleDownloadPdf = () => {
    setBusyFormat('pdf');
    try {
      downloadCertificatePdf(data);
      setDownloadedFormat('pdf');
      window.setTimeout(() => setDownloadedFormat(null), 2600);
    } finally {
      setBusyFormat(null);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tm-cert-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl rounded-2xl bg-white dark:bg-[#151A22] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <div className="min-w-0">
            <h2
              id="tm-cert-modal-title"
              className="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white truncate"
            >
              Official Type Mandal Certificate
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              Generated 100% offline · High-resolution PNG & A4 Landscape PDF
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close certificate preview"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* High-res Canvas Preview */}
        <div className="p-4 sm:p-6 bg-slate-100/80 dark:bg-[#0B0E13]">
          <div className="w-full rounded-xl overflow-hidden shadow-lg border border-slate-200 dark:border-slate-800 bg-[#F7F4EC]">
            <canvas
              ref={previewCanvasRef}
              className="w-full h-auto block"
              aria-label={`Certificate of Achievement for ${data.recipientName} at ${data.wpm} WPM`}
            />
          </div>
        </div>

        {/* Action Footer */}
        <div className="px-5 py-4 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-2">
            {downloadedFormat ? (
              <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
                <Check className="w-4 h-4" />
                Saved {downloadedFormat.toUpperCase()} certificate to your device.
              </span>
            ) : (
              <span>
                ID <span className="font-mono">{data.certificateId}</span> · Ready for offline save
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={handleDownloadPng}
              disabled={busyFormat !== null}
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#1B222E] text-slate-900 dark:text-slate-100 text-sm font-semibold inline-flex items-center justify-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4 shrink-0" />
              <span>{busyFormat === 'png' ? 'Exporting PNG...' : 'Download PNG'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadPdf}
              disabled={busyFormat !== null}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>{busyFormat === 'pdf' ? 'Exporting PDF...' : 'Download PDF'}</span>
              <Download className="w-4 h-4 shrink-0" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
