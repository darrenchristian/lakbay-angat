import { Loader2, X } from 'lucide-react';
import type { VideoPipelineStage } from '@/services/videoUploadService';

interface VideoUploadProgressBarProps {
  status: VideoPipelineStage;
  onCancel: () => void;
}

export function VideoUploadProgressBar({ status, onCancel }: VideoUploadProgressBarProps) {
  const stageBadge =
    status.stage === 'analyzing'
      ? { label: 'Analyzing', className: 'bg-sky-100 text-sky-900 border-sky-200' }
      : status.stage === 'compressing'
      ? { label: 'Auto-Compressing', className: 'bg-amber-100 text-amber-950 border-amber-300' }
      : { label: 'Uploading', className: 'bg-emerald-100 text-emerald-950 border-emerald-200' };

  const barClass =
    status.stage === 'compressing'
      ? 'bg-amber-500'
      : status.stage === 'uploading'
      ? 'bg-emerald-600'
      : 'bg-sky-500';

  return (
    <div className="rounded-2xl bg-white border border-[#E5DFD3] p-3.5 sm:p-4 space-y-2.5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${stageBadge.className}`}
          >
            <Loader2 className="w-3 h-3 animate-spin" />
            <span>{stageBadge.label}</span>
          </span>
          <span className="text-xs font-medium text-navy-900 truncate">{status.detail}</span>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 text-[11px] font-bold cursor-pointer shrink-0"
        >
          <X className="w-3 h-3" />
          <span>Cancel</span>
        </button>
      </div>

      <div className="w-full h-2.5 rounded-full bg-[#EFEAE0] overflow-hidden">
        <div
          className={`h-full transition-all duration-200 ${barClass}`}
          style={{ width: `${Math.max(4, Math.min(100, status.percent))}%` }}
        />
      </div>

      {status.stage === 'compressing' && (
        <p className="text-[11px] text-ink-500">
          Optimizing directly in your browser so visitors load it fast on mobile data — please keep
          this tab open until finished.
        </p>
      )}
    </div>
  );
}
