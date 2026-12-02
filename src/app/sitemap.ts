import type { MetadataRoute } from "next";
import { getContentMeta } from "@/lib/content/repo";
import { siteUrl } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { updatedAt } = await getContentMeta();
  return [{ url: `${siteUrl()}/`, lastModified: updatedAt ? new Date(updatedAt) : new Date(), changeFrequency: "monthly", priority: 1 }];
}
