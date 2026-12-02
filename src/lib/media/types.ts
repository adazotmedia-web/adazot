export interface MediaItem {
  id: string;
  /** Stored file name (unique); the bytes live in the media_chunks table. */
  file: string;
  /** Public URL, served by app/uploads/[file]/route.ts. */
  url: string;
  kind: "image" | "video";
  mime: string;
  size: number;
  width?: number;
  height?: number;
  originalName: string;
  alt: string;
  createdAt: string;
}
