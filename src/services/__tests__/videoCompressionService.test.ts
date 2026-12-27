import { describe, expect, it } from 'vitest';
import {
  MAX_STORAGE_VIDEO_BYTES,
  computeCompressionPlan,
  needsVideoCompression,
} from '@/services/videoCompressionService';

const MB = 1024 * 1024;

describe('videoCompressionService — crisp HD 1080p, Original & Compact planner', () => {
  it('skips compression for web-native MP4/WebM files already under 45 MB', () => {
    const file = {
      name: 'angat-promo.mp4',
      type: 'video/mp4',
      size: 18 * MB,
      durationSeconds: 90,
      width: 1920,
      height: 1080,
    };
    expect(needsVideoCompression(file, 'hd')).toBe(false);
    expect(computeCompressionPlan(file, 'hd')).toEqual({ action: 'direct-upload' });
  });

  it('smart-skips re-encoding in HD mode when an MP4 is already 1080p and <= 6.5 Mbps', () => {
    const file = {
      name: 'well-encoded-run.mp4',
      type: 'video/mp4',
      size: 60 * MB,
      durationSeconds: 240, // ~2.1 Mbps average bitrate
      width: 1920,
      height: 1080,
    };
    expect(computeCompressionPlan(file, 'hd')).toEqual({ action: 'direct-upload' });
  });

  it('keeps full crisp 1080p (~5 Mbps, ~150 MB) for a 4-minute 400 MB video in HD mode', () => {
    const plan = computeCompressionPlan(
      {
        name: 'lakbay-takbong-angat.mp4',
        type: 'video/mp4',
        size: 400 * MB,
        durationSeconds: 240,
        width: 1920,
        height: 1080,
      },
      'hd'
    );
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.tierLabel).toBe('1080p');
    expect(plan.targetWidth).toBe(1920);
    expect(plan.targetHeight).toBe(1080);
    expect(plan.videoBitrate).toBeGreaterThanOrEqual(4_800_000);
    expect(plan.audioBitrate).toBe(192_000);
    expect(plan.keyFrameInterval).toBe(2);
    const estMB = (((plan.videoBitrate + plan.audioBitrate) / 8) * 240) / MB;
    expect(estMB).toBeGreaterThan(120);
    expect(estMB).toBeLessThan(200);
  });

  it('uploads 400 MB MP4 untouched in Original mode, and blocks > 500 MB', () => {
    expect(
      computeCompressionPlan(
        {
          name: 'showcase-master.mp4',
          type: 'video/mp4',
          size: 400 * MB,
          durationSeconds: 240,
          width: 1920,
          height: 1080,
        },
        'original'
      )
    ).toEqual({ action: 'direct-upload' });

    const tooBig = computeCompressionPlan(
      {
        name: 'huge-master.mp4',
        type: 'video/mp4',
        size: MAX_STORAGE_VIDEO_BYTES + 20 * MB,
        durationSeconds: 300,
        width: 3840,
        height: 2160,
      },
      'original'
    );
    expect(tooBig.action).toBe('suggest-youtube');
  });

  it('preserves vertical 9:16 orientation at 720p (~2.5 Mbps) in Compact mode', () => {
    const plan = computeCompressionPlan(
      {
        name: 'reel-capcut.mov',
        type: 'video/quicktime',
        size: 400 * MB,
        durationSeconds: 360,
        width: 1080,
        height: 1920,
      },
      'compact'
    );
    expect(plan.action).toBe('compress');
    if (plan.action !== 'compress') return;
    expect(plan.tierLabel).toBe('720p');
    expect(plan.targetWidth).toBe(720);
    expect(plan.targetHeight).toBe(1280);
    expect(plan.videoBitrate).toBe(2_500_000);
  });

  it('suggests YouTube for oversized videos longer than 20 minutes', () => {
    const plan = computeCompressionPlan(
      {
        name: 'full-program.mp4',
        type: 'video/mp4',
        size: MAX_STORAGE_VIDEO_BYTES + 100 * MB,
        durationSeconds: 26 * 60,
        width: 1920,
        height: 1080,
      },
      'hd'
    );
    expect(plan.action).toBe('suggest-youtube');
    if (plan.action !== 'suggest-youtube') return;
    expect(plan.reason).toMatch(/youtube/i);
    expect(plan.reason).toMatch(/20 minutes/i);
  });
});
