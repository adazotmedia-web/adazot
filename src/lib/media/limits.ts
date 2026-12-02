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
