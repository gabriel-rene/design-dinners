import type { Badge, WorkLinks } from "./validate";

export type WorkStatus = "pending" | "published" | "rejected";

export type WorkImage = { url: string; width: number; height: number };

/** What public pages get. Never carries creator_email or ip_hash. */
export type PublicWork = {
  id: string;
  title: string;
  description: string | null;
  creatorName: string;
  creatorRole: string;
  badge: Badge | null;
  links: WorkLinks;
  /** The cover. */
  imageUrl: string;
  imageWidth: number;
  imageHeight: number;
  /** The other photos, in order. Empty for a one-photo piece. */
  extraImages: WorkImage[];
  friesCount: number;
  publishedAt: string;
  /** This browser already gave a papita. */
  given: boolean;
};

export type FeedPage = { works: PublicWork[]; nextCursor: string | null };

export type AdminWork = Omit<PublicWork, "imageUrl" | "extraImages" | "publishedAt" | "given"> & {
  status: WorkStatus;
  creatorEmail: string;
  /** Public URL when published, short-lived signed URL otherwise. */
  imageUrl: string | null;
  extraImageUrls: (string | null)[];
  createdAt: string;
  reviewedAt: string | null;
  publishedAt: string | null;
};
