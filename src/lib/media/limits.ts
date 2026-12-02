/** Upload size limits in bytes (configurable via MAX_IMAGE_MB / MAX_VIDEO_MB). */
export function uploadLimits() {
  const mb = (value: string | undefined, fallback: number) => {
    const n = Number(value);
    return (Number.isFinite(n) && n > 0 ? n : fallback) * 1024 * 1024;
  };
  return {
    image: mb(process.env.MAX_IMAGE_MB, 15),
    video: mb(process.env.MAX_VIDEO_MB, 120),
  };
}

export type UploadLimits = ReturnType<typeof uploadLimits>;

/**
 * Files are sent in parts of this size, one request each. Hosting platforms
 * cap request bodies (Vercel: 4.5 MB), so a single request never carries more.
 * Must be a multiple of the stored piece size (1 MiB).
 */
export const UPLOAD_PART_SIZE = 4 * 1024 * 1024;
