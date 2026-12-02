import type { Metadata } from "next";
import { MediaManager } from "@/components/admin/MediaManager";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContent } from "@/lib/content/repo";
import { ALL_SECTIONS } from "@/lib/content/schema";
import { uploadLimits } from "@/lib/media/limits";
import { listMedia } from "@/lib/media/repo";
import { collectMediaUsage } from "@/lib/media/usage";

export const metadata: Metadata = { title: "Photos & videos" };

export default async function MediaPage() {
  await requireAdmin();
  const [items, content] = await Promise.all([listMedia(), getContent()]);
  const usage = collectMediaUsage(ALL_SECTIONS, content as unknown as Record<string, unknown>);

  return (
    <>
      <PageHeader
        title="Photos & videos"
        description="Upload files here, then place them on the page from “Page content”. Photos are resized and stripped of location data automatically. For background videos, short (5–20 s) muted MP4 clips at 1080p or below work best."
      />
      <MediaManager items={items} usage={usage} limits={uploadLimits()} />
    </>
  );
}
