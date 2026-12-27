export const AUTO_COMPRESS_THRESHOLD_BYTES = 45 * 1024 * 1024; // 45 MiB
export const MAX_STORAGE_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MiB (matches supabase/config.jsonc)
export const TARGET_COMPRESSED_BYTES = 38 * 1024 * 1024; // 38 MiB target leaves headroom for VBR/container
export const RETRY_COMPRESSED_BYTES = 28 * 1024 * 1024; // Lower retry target if pass 1 overshoots
export const MAX_AUTO_COMPRESS_DURATION_SECONDS = 900; // 15 minutes

const WEB_NATIVE_VIDEO_EXTENSIONS = new Set(['mp4', 'webm']);
const CONVERTIBLE_CONTAINER_EXTENSIONS = new Set(['mov', 'm4v', 'mkv']);

export interface VideoProbeMeta {
  name: string;
  type: string;
  size: number;
  durationSeconds: number;
  width: number;
  height: number;
}

export interface CompressionPlanDirect {
  action: 'direct-upload';
}

export interface CompressionPlanSuggestYouTube {
  action: 'suggest-youtube';
  reason: string;
}

export interface CompressionPlanCompress {
  action: 'compress';
  targetWidth: number;
  targetHeight: number;
  videoBitrate: number;
  audioBitrate: number;
  frameRate: number;
  targetBytes: number;
  tierLabel: '1080p' | '720p' | '480p';
}

export type CompressionPlan =
  | CompressionPlanDirect
  | CompressionPlanSuggestYouTube
  | CompressionPlanCompress;

export function formatMegabytes(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileExtension(name: string): string {
  return name.split('.').pop()?.toLowerCase() ?? '';
}

function toEven(n: number): number {
  return Math.max(2, Math.floor(n / 2) * 2);
}

/**
 * Returns true if the browser exposes the WebCodecs VideoEncoder API needed for
 * fast, hardware-accelerated in-browser video compression.
 */
export function isWebCodecsSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.VideoEncoder === 'function' &&
    typeof window.VideoDecoder === 'function'
  );
}

/**
 * Determine whether a selected file should pass through automatic in-browser
 * compression/transcoding before uploading to Supabase Storage.
 */
export function needsVideoCompression(file: { name: string; type: string; size: number }): boolean {
  if (file.size > AUTO_COMPRESS_THRESHOLD_BYTES) return true;
  const ext = getFileExtension(file.name);
  if (CONVERTIBLE_CONTAINER_EXTENSIONS.has(ext)) return true;
  if (file.type === 'video/quicktime' || file.type === 'video/x-matroska') return true;
  if (ext && !WEB_NATIVE_VIDEO_EXTENSIONS.has(ext) && file.type.startsWith('video/')) return true;
  return false;
}

/**
 * Pure planner that computes orientation-aware dimensions and adaptive H.264/AAC
 * bitrates so compressed videos fit comfortably under the 50 MB Storage limit.
 */
export function computeCompressionPlan(
  meta: VideoProbeMeta,
  targetBytes = TARGET_COMPRESSED_BYTES
): CompressionPlan {
  if (!needsVideoCompression(meta)) {
    return { action: 'direct-upload' };
  }

  const duration = Math.max(1, meta.durationSeconds || 60);
  const isOversized = meta.size > AUTO_COMPRESS_THRESHOLD_BYTES;

  if (isOversized && duration > MAX_AUTO_COMPRESS_DURATION_SECONDS) {
    const mins = Math.round(duration / 60);
    return {
      action: 'suggest-youtube',
      reason: `This video is ~${mins} minutes long (${formatMegabytes(meta.size)}). Videos over 15 minutes are best uploaded to YouTube (Public or Unlisted) and pasted into the Video URL box below — it auto-converts in one step with no size limit.`,
    };
  }

  let maxLongEdge: number;
  let audioBitrate: number;
  let minVideoBitrate: number;
  let maxVideoBitrate: number;
  let tierLabel: '1080p' | '720p' | '480p';

  if (duration <= 180) {
    maxLongEdge = 1920;
    audioBitrate = 128_000;
    minVideoBitrate = 800_000;
    maxVideoBitrate = 4_200_000;
    tierLabel = '1080p';
  } else if (duration <= 480) {
    maxLongEdge = 1280;
    audioBitrate = 128_000;
    minVideoBitrate = 550_000;
    maxVideoBitrate = 2_500_000;
    tierLabel = '720p';
  } else {
    maxLongEdge = 854;
    audioBitrate = 96_000;
    minVideoBitrate = 320_000;
    maxVideoBitrate = 1_200_000;
    tierLabel = '480p';
  }

  // Fit inside maxLongEdge × maxShortEdge while preserving aspect ratio (no upscaling)
  const srcW = meta.width > 0 ? meta.width : 1280;
  const srcH = meta.height > 0 ? meta.height : 720;
  const longEdge = Math.max(srcW, srcH);
  const scale = longEdge > maxLongEdge ? maxLongEdge / longEdge : 1;
  const targetWidth = toEven(srcW * scale);
  const targetHeight = toEven(srcH * scale);

  // Reserve 6% for MP4 container metadata & VBR variance
  const totalBitsBudget = targetBytes * 8 * 0.94;
  const budgetVideoBitrate = Math.floor(totalBitsBudget / duration - audioBitrate);

  // If the file is already under 45 MB (e.g. a small .mov needing container conversion),
  // cap target bitrate near the original bitrate so we don't needlessly inflate file size.
  const sourceTotalBitrate = Math.floor((meta.size * 8) / duration);
  const effectiveMaxBitrate = isOversized
    ? maxVideoBitrate
    : Math.min(maxVideoBitrate, Math.max(minVideoBitrate, sourceTotalBitrate - audioBitrate));

  const videoBitrate = Math.max(
    minVideoBitrate,
    Math.min(effectiveMaxBitrate, budgetVideoBitrate)
  );

  return {
    action: 'compress',
    targetWidth,
    targetHeight,
    videoBitrate,
    audioBitrate,
    frameRate: 30,
    targetBytes,
    tierLabel,
  };
}

export interface LocalVideoInspection {
  durationSeconds: number;
  width: number;
  height: number;
  thumbnailFile: File | null;
}

/**
 * Inspect duration, dimensions, and capture a crisp JPEG thumbnail frame from a
 * local video file before compressing or uploading.
 */
export function probeLocalVideoMetadata(file: File): Promise<LocalVideoInspection> {
  return new Promise((resolve) => {
    const tempUrl = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.preload = 'auto';
    vid.muted = true;
    vid.playsInline = true;

    let settled = false;
    const finish = (result: LocalVideoInspection) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(safetyTimer);
      vid.removeAttribute('src');
      vid.load();
      URL.revokeObjectURL(tempUrl);
      resolve(result);
    };

    const safetyTimer = window.setTimeout(() => {
      finish({
        durationSeconds: Number.isFinite(vid.duration) && vid.duration > 0 ? Math.floor(vid.duration) : 60,
        width: vid.videoWidth || 1280,
        height: vid.videoHeight || 720,
        thumbnailFile: null,
      });
    }, 6000);

    const captureFrame = () => {
      const durationSeconds =
        Number.isFinite(vid.duration) && vid.duration > 0 ? Math.floor(vid.duration) : 60;
      const width = vid.videoWidth || 1280;
      const height = vid.videoHeight || 720;

      if (!vid.videoWidth || !vid.videoHeight) {
        finish({ durationSeconds, width, height, thumbnailFile: null });
        return;
      }

      try {
        const maxW = 1280;
        const scale = Math.min(1, maxW / vid.videoWidth);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(vid.videoWidth * scale);
        canvas.height = Math.round(vid.videoHeight * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          finish({ durationSeconds, width, height, thumbnailFile: null });
          return;
        }
        ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
        canvas.toBlob(
          (blob) => {
            const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-') || 'video';
            const thumbnailFile = blob
              ? new File([blob], `${baseName}-thumb.jpg`, { type: 'image/jpeg' })
              : null;
            finish({ durationSeconds, width, height, thumbnailFile });
          },
          'image/jpeg',
          0.86
        );
      } catch {
        finish({ durationSeconds, width, height, thumbnailFile: null });
      }
    };

    vid.onloadedmetadata = () => {
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 0;
      if (dur > 0.5) {
        // Jump past initial black fade-in frames without going too far into short clips
        const targetTime = Math.min(2, dur * 0.15);
        vid.onseeked = captureFrame;
        try {
          vid.currentTime = targetTime;
        } catch {
          captureFrame();
        }
      } else {
        captureFrame();
      }
    };

    vid.onerror = () => {
      finish({ durationSeconds: 60, width: 1280, height: 720, thumbnailFile: null });
    };

    vid.src = tempUrl;
  });
}

export interface CompressVideoOptions {
  plan: CompressionPlanCompress;
  onProgress?: (percent: number) => void;
  signal?: AbortSignal;
}

/**
 * Lazily loads `mediabunny` and compresses a video file into a web-friendly
 * H.264/AAC MP4 (`fastStart: 'in-memory'`) using hardware-accelerated WebCodecs.
 */
export async function compressVideoInBrowser(
  file: File,
  { plan, onProgress, signal }: CompressVideoOptions
): Promise<File> {
  if (!isWebCodecsSupported()) {
    throw new Error(
      'Your browser does not support automatic video compression. Please try Google Chrome or Microsoft Edge, or upload the video to YouTube and paste the link below.'
    );
  }

  if (signal?.aborted) {
    throw new DOMException('Video compression canceled.', 'AbortError');
  }

  // Dynamically imported so public QR visitors never download mediabunny
  const {
    ALL_FORMATS,
    BlobSource,
    BufferTarget,
    Conversion,
    ConversionCanceledError,
    Input,
    Mp4OutputFormat,
    Output,
    Quality,
    canEncodeAudio,
  } = await import('mediabunny');

  if (signal?.aborted) {
    throw new DOMException('Video compression canceled.', 'AbortError');
  }

  const input = new Input({
    formats: ALL_FORMATS,
    source: new BlobSource(file),
  });

  const target = new BufferTarget();
  const output = new Output({
    format: new Mp4OutputFormat({ fastStart: 'in-memory' }),
    target,
  });

  let abortListener: (() => void) | null = null;

  try {
    const aacSupported = await canEncodeAudio('aac').catch(() => false);

    const conversion = await Conversion.init({
      input,
      output,
      tracks: 'primary',
      showWarnings: false,
      video: {
        codec: 'avc',
        width: plan.targetWidth,
        height: plan.targetHeight,
        fit: 'contain',
        frameRate: plan.frameRate,
        forceTranscode: true,
        hardwareAcceleration: 'no-preference',
        quality: new Quality({
          bitrate: plan.videoBitrate,
          bitrateMode: 'variable',
        }),
      },
      audio: aacSupported
        ? {
            codec: 'aac',
            forceTranscode: true,
            quality: new Quality({
              bitrate: plan.audioBitrate,
            }),
          }
        : undefined,
    });

    if (!conversion.isValid) {
      throw new Error(
        'This video format could not be compressed in this browser. Try Chrome/Edge or paste a YouTube link instead.'
      );
    }

    conversion.onProgress = (progress) => {
      onProgress?.(Math.min(99, Math.round(progress * 100)));
    };

    if (signal) {
      abortListener = () => {
        void conversion.cancel();
      };
      if (signal.aborted) {
        await conversion.cancel();
        throw new DOMException('Video compression canceled.', 'AbortError');
      }
      signal.addEventListener('abort', abortListener, { once: true });
    }

    await conversion.execute();
    onProgress?.(100);

    const buffer = target.buffer;
    if (!buffer || buffer.byteLength === 0) {
      throw new Error('Video compression finished with an empty file. Please try a different clip or paste a YouTube link.');
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9-_]+/g, '-') || 'video';
    return new File([buffer], `${baseName}-compressed.mp4`, { type: 'video/mp4' });
  } catch (err) {
    if (
      signal?.aborted ||
      err instanceof ConversionCanceledError ||
      (err instanceof Error && err.name === 'ConversionCanceledError')
    ) {
      throw new DOMException('Video compression canceled.', 'AbortError');
    }
    throw err;
  } finally {
    if (signal && abortListener) {
      signal.removeEventListener('abort', abortListener);
    }
    input.dispose();
  }
}
