import { describe, expect, it } from 'vitest';
import {
  AUTO_COMPRESS_THRESHOLD_BYTES,
  MAX_STORAGE_VIDEO_BYTES,
  computeCompressionPlan,
  needsVideoCompression,
} from '@/services/videoCompressionService';

const MB = 1024 * 1024;

describe('videoCompressionService — smart adaptive planner', () => {
  it('skips compression for web-native MP4/WebM files under 45 MB', () => {
    const file = {
      name: 'angat-promo.mp4',
      type: 'video/mp4',
      size: 18 * MB,
      durationSeconds: 90,
      width: 1920,
      height: 1080,
    };
    expect(needsVideoCompression(file)).toBe(false);
    expect(computeCompressionPlan(file)).toEqual({ action: 'direct-upload' });
  });

  it('converts small .mov files to web-safe MP4 without downscaling past source size', () => {
    const file = {
      name: 'iphone-clip.mov',
      type: 'video/quicktime',
      size: 12 * MB,
      durationSeconds: 30,
      width: 1280,
      height: 720,
    };
    expect(needsVideoCompression(file)).toBe(true);
    const plan = computeCompressionPlan(file);
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.targetWidth).toBe(1280);
    expect(plan.targetHeight).toBe(720);
    expect(plan.tierLabel).toBe('1080p');
  });

  it('plans 1080p H.264 compression for a 400 MB 3-minute 4K landscape video fitting under 50 MB', () => {
    const plan = computeCompressionPlan({
      name: 'angat-4k-export.mp4',
      type: 'video/mp4',
      size: 400 * MB,
      durationSeconds: 180,
      width: 3840,
      height: 2160,
    });
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.tierLabel).toBe('1080p');
    expect(plan.targetWidth).toBe(1920);
    expect(plan.targetHeight).toBe(1080);
    expect(plan.targetWidth % 2).toBe(0);
    expect(plan.targetHeight % 2).toBe(0);
    const estBytes = ((plan.videoBitrate + plan.audioBitrate) / 8) * 180;
    expect(estBytes).toBeLessThan(MAX_STORAGE_VIDEO_BYTES);
  });

  it('preserves vertical 9:16 orientation at 720p for a 400 MB 6-minute reel', () => {
    const plan = computeCompressionPlan({
      name: 'reel-capcut.mov',
      type: 'video/quicktime',
      size: 400 * MB,
      durationSeconds: 360,
      width: 1080,
      height: 1920,
    });
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.tierLabel).toBe('720p');
    expect(plan.targetWidth).toBe(720);
    expect(plan.targetHeight).toBe(1280);
    const estBytes = ((plan.videoBitrate + plan.audioBitrate) / 8) * 360;
    expect(estBytes).toBeLessThan(MAX_STORAGE_VIDEO_BYTES);
  });

  it('plans 480p for a 12-minute 350 MB video', () => {
    const plan = computeCompressionPlan({
      name: 'festival-recap.mp4',
      type: 'video/mp4',
      size: 350 * MB,
      durationSeconds: 720,
      width: 1920,
      height: 1080,
    });
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.tierLabel).toBe('480p');
    expect(plan.targetWidth).toBe(854);
    expect(plan.targetHeight).toBe(480);
    expect(plan.audioBitrate).toBe(96_000);
    const estBytes = ((plan.videoBitrate + plan.audioBitrate) / 8) * 720;
    expect(estBytes).toBeLessThan(MAX_STORAGE_VIDEO_BYTES);
  });

  it('suggests YouTube for oversized videos longer than 15 minutes', () => {
    const plan = computeCompressionPlan({
      name: 'full-program.mp4',
      type: 'video/mp4',
      size: AUTO_COMPRESS_THRESHOLD_BYTES + 200 * MB,
      durationSeconds: 22 * 60,
      width: 1920,
      height: 1080,
    });
    expect(plan.action).toBe('suggest-youtube');
    if (plan.action !== 'suggest-youtube') return;
    expect(plan.reason).toMatch(/youtube/i);
    expect(plan.reason).toMatch(/15 minutes/i);
  });
});
