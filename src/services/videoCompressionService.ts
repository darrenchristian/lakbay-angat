export const AUTO_COMPRESS_THRESHOLD_BYTES = 45 * 1024 * 1024; // 45 MiB (legacy alias)
export const MAX_STORAGE_VIDEO_BYTES = 500 * 1024 * 1024; // 500 MiB self-hosted limit via TUS chunked uploads
export const TARGET_COMPRESSED_BYTES = 180 * 1024 * 1024; // Soft HD safety target
export const RETRY_COMPRESSED_BYTES = 140 * 1024 * 1024; // Lower retry target if pass 1 overshoots
export const MAX_AUTO_COMPRESS_DURATION_SECONDS = 1200; // 20 minutes
export const HD_SMART_SKIP_MAX_BITRATE = 6_500_000; // 6.5 Mbps average bitrate

export type VideoQualityPreset = 'hd' | 'original' | 'compact';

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
  keyFrameInterval: number;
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

function isWebNativeContainer(file: { name: string; type: string }): boolean {
  const ext = getFileExtension(file.name);
  if (CONVERTIBLE_CONTAINER_EXTENSIONS.has(ext)) return false;
  if (file.type === 'video/quicktime' || file.type === 'video/x-matroska') return false;
  if (ext && !WEB_NATIVE_VIDEO_EXTENSIONS.has(ext) && file.type.startsWith('video/')) return false;
  return true;
}

/**
 * Determine whether a selected file should pass through automatic in-browser
 * compression/transcoding before uploading to Supabase Storage.
 */
export function needsVideoCompression(
  file: { name: string; type: string; size: number },
  preset: VideoQualityPreset = 'hd'
): boolean {
  if (!isWebNativeContainer(file)) return true;
  if (preset === 'original') return false;
  if (file.size > AUTO_COMPRESS_THRESHOLD_BYTES) return true;
  return false;
}

/**
 * Pure planner that computes orientation-aware dimensions and crisp YouTube-grade
 * H.264/AAC bitrates fitting safely under the 500 MiB self-hosted Storage limit.
 */
export function computeCompressionPlan(
  meta: VideoProbeMeta,
  presetOrTargetBytes: VideoQualityPreset | number = 'hd'
): CompressionPlan {
  const preset: VideoQualityPreset =
    typeof presetOrTargetBytes === 'number' ? 'hd' : presetOrTargetBytes;
  const duration = Math.max(1, meta.durationSeconds || 60);
  const srcW = meta.width > 0 ? meta.width : 1280;
  const srcH = meta.height > 0 ? meta.height : 720;
  const longEdge = Math.max(srcW, srcH);
  const nativeContainer = isWebNativeContainer(meta);
  const sourceTotalBitrate = Math.floor((meta.size * 8) / duration);

  // Original Quality: upload .mp4/.webm untouched (<= 500 MiB); convert raw .mov/.mkv at crisp 8 Mbps 1080p
  if (preset === 'original') {
    if (nativeContainer) {
      if (meta.size > MAX_STORAGE_VIDEO_BYTES) {
        return {
          action: 'suggest-youtube',
          reason: `This original video is ${formatMegabytes(meta.size)} (over 500 MB). Choose "HD 1080p" to optimize it sharply, or upload it to YouTube and paste the link below.`,
        };
      }
      return { action: 'direct-upload' };
    }
    const scale = longEdge > 1920 ? 1920 / longEdge : 1;
    return {
      action: 'compress',
      targetWidth: toEven(srcW * scale),
      targetHeight: toEven(srcH * scale),
      videoBitrate: Math.min(8_000_000, Math.max(3_000_000, sourceTotalBitrate)),
      audioBitrate: 192_000,
      frameRate: 30,
      keyFrameInterval: 2,
      targetBytes: MAX_STORAGE_VIDEO_BYTES - 15 * 1024 * 1024,
      tierLabel: '1080p',
    };
  }

  // HD 1080p Smart-Skip: if an MP4/WebM is already <= 500 MB, <= 1080p, and <= 6.5 Mbps, upload untouched!
  if (
    preset === 'hd' &&
    nativeContainer &&
    meta.size <= MAX_STORAGE_VIDEO_BYTES &&
    longEdge <= 1920 &&
    sourceTotalBitrate <= HD_SMART_SKIP_MAX_BITRATE
  ) {
    return { action: 'direct-upload' };
  }

  // Small web-native files under threshold skip unnecessary re-encoding
  if (!needsVideoCompression(meta, preset)) {
    return { action: 'direct-upload' };
  }

  if (meta.size > MAX_STORAGE_VIDEO_BYTES && duration > MAX_AUTO_COMPRESS_DURATION_SECONDS) {
    const mins = Math.round(duration / 60);
    return {
      action: 'suggest-youtube',
      reason: `This video is ~${mins} minutes long (${formatMegabytes(meta.size)}). Videos over 20 minutes are best uploaded to YouTube (Public or Unlisted) and pasted into the Video URL box below — it auto-converts in one step with no size limit.`,
    };
  }

  let maxLongEdge: number;
  let audioBitrate: number;
  let minVideoBitrate: number;
  let targetBitrateCeiling: number;
  let tierLabel: '1080p' | '720p' | '480p';

  if (preset === 'compact') {
    maxLongEdge = duration <= 900 ? 1280 : 854;
    audioBitrate = 128_000;
    minVideoBitrate = 1_200_000;
    targetBitrateCeiling = duration <= 900 ? 2_500_000 : 1_500_000;
    tierLabel = duration <= 900 ? '720p' : '480p';
  } else if (duration <= 600) {
    // Crisp YouTube-grade 1080p HD (~5 Mbps) for videos up to 10 minutes
    maxLongEdge = 1920;
    audioBitrate = 192_000;
    minVideoBitrate = 2_800_000;
    targetBitrateCeiling = 5_000_000;
    tierLabel = '1080p';
  } else if (duration <= 1200) {
    // Long 10–20 min videos: crisp 720p (~2.8 Mbps) fitting cleanly under 500 MiB
    maxLongEdge = 1280;
    audioBitrate = 128_000;
    minVideoBitrate = 1_500_000;
    targetBitrateCeiling = 2_800_000;
    tierLabel = '720p';
  } else {
    const mins = Math.round(duration / 60);
    return {
      action: 'suggest-youtube',
      reason: `This video is ~${mins} minutes long (${formatMegabytes(meta.size)}). Videos over 20 minutes are best uploaded to YouTube (Public or Unlisted) and pasted into the Video URL box below.`,
    };
  }

  const scale = longEdge > maxLongEdge ? maxLongEdge / longEdge : 1;
  const targetWidth = toEven(srcW * scale);
  const targetHeight = toEven(srcH * scale);

  // Never exceed the 480 MiB safe ceiling even for very long videos
  const hardTargetBytes =
    typeof presetOrTargetBytes === 'number'
      ? Math.min(presetOrTargetBytes, 480 * 1024 * 1024)
      : 480 * 1024 * 1024;
  const budgetVideoBitrate = Math.floor((hardTargetBytes * 8 * 0.94) / duration - audioBitrate);

  const isOversized = meta.size > AUTO_COMPRESS_THRESHOLD_BYTES;
  const effectiveMaxBitrate = isOversized
    ? targetBitrateCeiling
    : Math.min(targetBitrateCeiling, Math.max(minVideoBitrate, sourceTotalBitrate - audioBitrate));

  const videoBitrate = Math.max(
    minVideoBitrate,
    Math.min(effectiveMaxBitrate, budgetVideoBitrate)
  );
  const estimatedBytes = Math.round(((videoBitrate + audioBitrate) / 8) * duration * 1.06);

  return {
    action: 'compress',
    targetWidth,
    targetHeight,
    videoBitrate,
    audioBitrate,
    frameRate: 30,
    keyFrameInterval: 2,
    targetBytes: Math.min(hardTargetBytes, estimatedBytes),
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
        keyFrameInterval: plan.keyFrameInterval,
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
