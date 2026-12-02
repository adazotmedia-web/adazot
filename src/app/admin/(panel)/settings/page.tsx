import type { Metadata } from "next";
import { SectionEditor } from "@/components/admin/SectionEditor";
import { PageHeader } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/auth/session";
import { getContent, getContentMeta } from "@/lib/content/repo";
import { SETTINGS_SECTION } from "@/lib/content/schema";
import { uploadLimits } from "@/lib/media/limits";
import { listMedia } from "@/lib/media/repo";

export const metadata: Metadata = { title: "Business details" };

export default async function SettingsPage() {
  await requireAdmin();
  const [content, meta, media] = await Promise.all([getContent(), getContentMeta(), listMedia()]);

  return (
    <>
      <PageHeader title="Business details" description="Contact details, location and social links used across the site and in search results." />
      <SectionEditor
        section={SETTINGS_SECTION}
        initialValue={content.settings as unknown as Record<string, unknown>}
        media={media}
        limits={uploadLimits()}
        customised={meta.customised.includes("settings")}
      />
    </>
  );
}
