import { isSupabaseConfigured, supabase } from '@/lib/supabase';
import {
  MAX_STORAGE_VIDEO_BYTES,
  RETRY_COMPRESSED_BYTES,
  compressVideoInBrowser,
  computeCompressionPlan,
  formatMegabytes,
  probeLocalVideoMetadata,
} from '@/services/videoCompressionService';

export const MAX_VIDEO_UPLOAD_BYTES = MAX_STORAGE_VIDEO_BYTES; // 50 MiB (matches supabase/config.jsonc)

const ALLOWED_VIDEO_EXTENSIONS = new Set(['mp4', 'webm', 'mov', 'm4v', 'mkv']);

export interface YouTubeNormalized {
  videoId: string;
  embedUrl: string;
  thumbnailUrl: string;
}

export interface VideoPipelineStage {
  stage: 'analyzing' | 'compressing' | 'uploading';
  percent: number;
  detail: string;
}

export interface PreparedVideoUploadResult {
  publicUrl: string;
  durationSeconds: number;
  originalBytes: number;
  finalBytes: number;
  wasCompressed: boolean;
  thumbnailFile: File | null;
}

/**
 * Parse normal YouTube links (`watch?v=`, `youtu.be/`, `shorts/`, `embed/`) into
 * a clean embed URL and auto-detected thumbnail. Returns null for non-YouTube URLs.
 */
export function normalizeYouTubeUrl(rawUrl: string): YouTubeNormalized | null {
  const input = rawUrl.trim();
  if (!input) return null;

  try {
    const u = new URL(input);
    const host = u.hostname.replace(/^www\./, '').toLowerCase();
    let videoId = '';

    if (host === 'youtu.be') {
      videoId = u.pathname.replace(/^\//, '').split('/')[0] ?? '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      if (u.pathname === '/watch') {
        videoId = u.searchParams.get('v') ?? '';
      } else if (u.pathname.startsWith('/embed/')) {
        videoId = u.pathname.split('/embed/')[1]?.split('/')[0] ?? '';
      } else if (u.pathname.startsWith('/shorts/')) {
        videoId = u.pathname.split('/shorts/')[1]?.split('/')[0] ?? '';
      } else if (u.pathname.startsWith('/live/')) {
        videoId = u.pathname.split('/live/')[1]?.split('/')[0] ?? '';
      }
    }

    if (!videoId || !/^[a-zA-Z0-9_-]{6,20}$/.test(videoId)) return null;

    return {
      videoId,
      embedUrl: `https://www.youtube.com/embed/${videoId}`,
      thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
    };
  } catch {
    return null;
  }
}

/**
 * Validate video container type. Oversized videos are no longer rejected upfront
 * because `prepareAndUploadVideo` automatically compresses them in the browser.
 */
export function validateVideoFileType(file: { name: string; type: string }): string | null {
  const ext = file.name.split('.').pop()?.toLowerCase() ?? '';
  const isVideoMime = file.type.startsWith('video/');
  if (!isVideoMime && !ALLOWED_VIDEO_EXTENSIONS.has(ext)) {
    return 'Please select an MP4, MOV, M4V, MKV, or WebM video file.';
  }
  return null;
}

export function validateVideoFile(file: { name: string; type: string; size: number }): string | null {
  const typeErr = validateVideoFileType(file);
  if (typeErr) return typeErr;
  if (file.size > MAX_VIDEO_UPLOAD_BYTES) {
    const mb = (file.size / (1024 * 1024)).toFixed(1);
    return `Video is ${mb} MB, which exceeds the 50 MB storage upload limit.`;
  }
  return null;
}

/**
 * Upload an MP4/WebM video file directly to Supabase Storage (`lakbay-media`) with
 * live XHR percentage progress reporting and optional AbortSignal cancellation.
 */
export async function uploadVideoAsset(
  file: File,
  folder = 'hero-videos',
  onProgress?: (percent: number) => void,
  signal?: AbortSignal
): Promise<string> {
  const validationError = validateVideoFile(file);
  if (validationError) throw new Error(validationError);

  if (signal?.aborted) {
    throw new DOMException('Upload canceled.', 'AbortError');
  }

  if (!isSupabaseConfigured || !supabase) {
    onProgress?.(100);
    return URL.createObjectURL(file);
  }

  const supabaseUrl = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim() ?? '';
  const supabaseKey =
    (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined)?.trim() ||
    (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim() ||
    '';

  const { data: sessionData } = await supabase.auth.getSession();
  const accessToken = sessionData.session?.access_token;
  if (!accessToken) {
    throw new Error('Please sign in at /core before uploading videos.');
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'mp4';
  const safePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const uploadUrl = `${supabaseUrl}/storage/v1/object/lakbay-media/${safePath}`;

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', uploadUrl, true);
    xhr.setRequestHeader('Authorization', `Bearer ${accessToken}`);
    xhr.setRequestHeader('apikey', supabaseKey);
    xhr.setRequestHeader('x-upsert', 'true');
    xhr.setRequestHeader('Content-Type', file.type || 'video/mp4');

    const onAbort = () => xhr.abort();
    signal?.addEventListener('abort', onAbort, { once: true });

    const cleanup = () => {
      signal?.removeEventListener('abort', onAbort);
    };

    xhr.upload.onprogress = (ev) => {
      if (ev.lengthComputable && onProgress) {
        onProgress(Math.min(99, Math.round((ev.loaded / ev.total) * 100)));
      }
    };

    xhr.onload = () => {
      cleanup();
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        let msg = `Video upload failed (HTTP ${xhr.status}).`;
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (parsed?.message || parsed?.error) {
            msg = String(parsed.message || parsed.error);
          }
        } catch {
          // keep default message
        }
        reject(new Error(msg));
      }
    };

    xhr.onerror = () => {
      cleanup();
      reject(new Error('Network error while uploading video.'));
    };

    xhr.onabort = () => {
      cleanup();
      reject(new DOMException('Upload canceled.', 'AbortError'));
    };

    xhr.send(file);
  });

  const { data } = supabase.storage.from('lakbay-media').getPublicUrl(safePath);
  return data.publicUrl;
}

/**
 * Full zero-IT upload pipeline for staff: inspects video metadata & thumbnail,
 * automatically compresses large (>45 MB) or raw (.MOV/.M4V/.MKV) files via
 * WebCodecs (`mediabunny`), retries once at a lower bitrate if still >49.5 MB,
 * and uploads straight to Supabase Storage with live stage/progress reporting.
 */
export async function prepareAndUploadVideo(
  file: File,
  options: {
    folder?: string;
    onStage?: (status: VideoPipelineStage) => void;
    signal?: AbortSignal;
  } = {}
): Promise<PreparedVideoUploadResult> {
  const { folder = 'videos', onStage, signal } = options;
  const typeErr = validateVideoFileType(file);
  if (typeErr) throw new Error(typeErr);

  onStage?.({
    stage: 'analyzing',
    percent: 4,
    detail: `Checking ${file.name} (${formatMegabytes(file.size)})...`,
  });

  const inspected = await probeLocalVideoMetadata(file);
  if (signal?.aborted) {
    throw new DOMException('Upload canceled.', 'AbortError');
  }

  const plan = computeCompressionPlan({
    name: file.name,
    type: file.type,
    size: file.size,
    durationSeconds: inspected.durationSeconds,
    width: inspected.width,
    height: inspected.height,
  });

  if (plan.action === 'suggest-youtube') {
    throw new Error(plan.reason);
  }

  let fileToUpload = file;
  let wasCompressed = false;

  if (plan.action === 'compress') {
    wasCompressed = true;
    onStage?.({
      stage: 'compressing',
      percent: 2,
      detail: `Compressing ${formatMegabytes(file.size)} → mobile-friendly ${plan.tierLabel} MP4...`,
    });

    fileToUpload = await compressVideoInBrowser(file, {
      plan,
      signal,
      onProgress: (pct) => {
        onStage?.({
          stage: 'compressing',
          percent: pct,
          detail: `Compressing ${formatMegabytes(file.size)} → ${plan.tierLabel} MP4 (${pct}%)`,
        });
      },
    });

    // Safety retry if VBR overshoot left file slightly above Supabase Storage cap
    if (fileToUpload.size > MAX_VIDEO_UPLOAD_BYTES - 512 * 1024) {
      const retryPlan = computeCompressionPlan(
        {
          name: file.name,
          type: file.type,
          size: file.size,
          durationSeconds: inspected.durationSeconds,
          width: inspected.width,
          height: inspected.height,
        },
        RETRY_COMPRESSED_BYTES
      );
      if (retryPlan.action === 'compress') {
        onStage?.({
          stage: 'compressing',
          percent: 5,
          detail: `Fine-tuning size (${formatMegabytes(fileToUpload.size)} → ≤ 35 MB)...`,
        });
        fileToUpload = await compressVideoInBrowser(file, {
          plan: retryPlan,
          signal,
          onProgress: (pct) => {
            onStage?.({
              stage: 'compressing',
              percent: pct,
              detail: `Fine-tuning video size (${pct}%)`,
            });
          },
        });
      }
    }

    if (fileToUpload.size > MAX_VIDEO_UPLOAD_BYTES) {
      throw new Error(
        `Even after compression, this video is ${formatMegabytes(fileToUpload.size)} (over 50 MB). Please upload it to YouTube and paste the link below.`
      );
    }
  }

  onStage?.({
    stage: 'uploading',
    percent: 2,
    detail: `Uploading ${formatMegabytes(fileToUpload.size)}...`,
  });

  const publicUrl = await uploadVideoAsset(
    fileToUpload,
    folder,
    (pct) => {
      onStage?.({
        stage: 'uploading',
        percent: pct,
        detail: `Uploading ${formatMegabytes(fileToUpload.size)} (${pct}%)`,
      });
    },
    signal
  );

  return {
    publicUrl,
    durationSeconds: inspected.durationSeconds,
    originalBytes: file.size,
    finalBytes: fileToUpload.size,
    wasCompressed,
    thumbnailFile: inspected.thumbnailFile,
  };
}

/**
 * Capture the current visible frame of a `<video>` element as a JPEG File so staff
 * can set a crisp poster/thumbnail with 1 click.
 */
export async function capturePosterFrameFromVideo(
  videoEl: HTMLVideoElement,
  fileName = 'hero-poster.jpg'
): Promise<File | null> {
  if (!videoEl.videoWidth || !videoEl.videoHeight) return null;
  try {
    const maxW = 1280;
    const scale = Math.min(1, maxW / videoEl.videoWidth);
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(videoEl.videoWidth * scale);
    canvas.height = Math.round(videoEl.videoHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.drawImage(videoEl, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.86)
    );
    if (!blob) return null;
    return new File([blob], fileName, { type: 'image/jpeg' });
  } catch {
    return null;
  }
}

/**
 * Read a local video file's duration in seconds quickly before uploading finishes.
 */
export function probeLocalVideoDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const tempUrl = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'metadata';
    const cleanup = () => {
      vid.removeAttribute('src');
      URL.revokeObjectURL(tempUrl);
    };
    vid.onloadedmetadata = () => {
      const dur = Number.isFinite(vid.duration) ? Math.floor(vid.duration) : null;
      cleanup();
      resolve(dur && dur > 0 ? dur : null);
    };
    vid.onerror = () => {
      cleanup();
      resolve(null);
    };
    vid.src = tempUrl;
  });
}
