import { randomUUID } from "node:crypto";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import sharp from "sharp";
import { afterAll, describe, expect, it } from "vitest";

import { decodeCursor } from "./cursor";
import {
  PENDING_BUCKET,
  PUBLIC_BUCKET,
  PUBLIC_MAX_EDGE,
  approveWork,
  claimUploads,
  countPending,
  countRecentSubmissions,
  createUploadTicket,
  deleteWork,
  getPublishedWork,
  hideWork,
  insertWork,
  listFeed,
  listWorksByStatus,
  pendingObjectInfo,
  rejectWork,
  releaseUploads,
  toggleFry,
} from "./db";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const isLocal = /^http:\/\/(127\.0\.0\.1|localhost):54321\/?$/.test(url);
const stamp = `VITRINA-DB-${Date.now()}`;
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

describe.skipIf(!isLocal || !serviceKey)("vitrina db (local Supabase)", () => {
  // Suite callbacks still run when skipped, and createClient throws on an empty
  // URL; the placeholder never connects (no test body runs without real env).
  const clientUrl = url || "http://skipped.invalid";
  const db = createClient(clientUrl, serviceKey ?? "skipped", { auth: { persistSession: false } });
  const ipHash = `ip-${stamp}`;

  type TestImage = { body: Buffer; ext: string; mime: string };
  const SMALL: TestImage = { body: PNG, ext: "png", mime: "image/png" };

  async function uploaded(image = SMALL) {
    const path = `${randomUUID()}.${image.ext}`;
    await createUploadTicket(db, path, ipHash);
    await db.storage.from(PENDING_BUCKET).upload(path, image.body, { contentType: image.mime });
    return path;
  }

  async function submitted(title = "obra", image = SMALL, extraCount = 0) {
    const path = await uploaded(image);
    const extra: string[] = [];
    for (let i = 0; i < extraCount; i++) extra.push(await uploaded());
    const id = await insertWork(
      db,
      {
        name: "Ana Prueba", email: "ana@ejemplo.com", role: "Ilustradora",
        title: `${stamp} ${title}`, description: null, badge: null,
        links: { website: "https://ana.example.com/" },
        images: [path, ...extra].map((p) => ({ path: p, width: 1, height: 1 })),
      },
      ipHash,
    );
    return { id, path, extra };
  }

  const inBucket = async (bucket: string, path: string) =>
    (await db.storage.from(bucket).download(path)).error === null;
  const ticketExists = async (path: string) =>
    ((await db.from("vitrina_uploads").select("path").eq("path", path)).data ?? []).length === 1;

  async function published(publishedAt: string, badge: string | null = null) {
    const { id } = await submitted();
    await db.from("vitrina_works").update({ status: "published", published_at: publishedAt, badge }).eq("id", id);
    return id;
  }

  afterAll(async () => {
    const { data } = await db.from("vitrina_works").select("id").like("title", `${stamp}%`);
    for (const row of data ?? []) await deleteWork(db, row.id);
    await db.from("vitrina_uploads").delete().eq("ip_hash", ipHash);
  });

  it("claims uploads all or none, once", async () => {
    const [a, b, c] = [await uploaded(), await uploaded(), await uploaded()];
    expect(await claimUploads(db, [a, `${randomUUID()}.png`])).toBe(false); // one is not ours
    expect(await claimUploads(db, [a, b])).toBe(true); // so `a` was given back
    expect(await claimUploads(db, [b, c])).toBe(false); // `b` belongs to another piece
    await releaseUploads(db, [a, b]);
    expect(await claimUploads(db, [a, b, c])).toBe(true);
  });

  it("publishes, hides and deletes every photo of a piece, in order", async () => {
    const { id, path, extra } = await submitted("serie", SMALL, 3);
    const all = [path, ...extra];
    const pending = (await listWorksByStatus(db, "pending")).find((w) => w.id === id);
    expect(pending?.extraImageUrls.map((u) => extra.findIndex((p) => u?.includes(p)))).toEqual([0, 1, 2]);

    // An earlier approve died after moving one of the extra photos.
    const { data: blob } = await db.storage.from(PENDING_BUCKET).download(extra[0]);
    await db.storage.from(PUBLIC_BUCKET).upload(extra[0], blob as Blob, { contentType: "image/png" });
    await db.storage.from(PENDING_BUCKET).remove([extra[0]]);

    expect(await approveWork(db, id)).toBe(true);
    for (const p of all) expect([await inBucket(PUBLIC_BUCKET, p), await inBucket(PENDING_BUCKET, p)]).toEqual([true, false]);
    const work = await getPublishedWork(db, id, null);
    expect(work?.imageUrl).toContain(path);
    expect(work?.extraImages.map((image) => image.url.split("/").pop())).toEqual(extra);
    expect(work?.extraImages[0]).toMatchObject({ width: 1, height: 1 });
    // The feed function returns them too, not only the single-piece view.
    const feed = await listFeed(db, { cursor: null, onlyAvailable: false, fanId: null });
    expect(feed.works.find((w) => w.id === id)?.extraImages).toHaveLength(3);

    expect(await hideWork(db, id)).toBe(true);
    for (const p of all) expect([await inBucket(PUBLIC_BUCKET, p), await inBucket(PENDING_BUCKET, p)]).toEqual([false, true]);

    expect(await deleteWork(db, id)).toBe(true);
    for (const p of all) {
      expect(await inBucket(PENDING_BUCKET, p)).toBe(false);
      expect(await ticketExists(p)).toBe(false);
    }
  });

  it("a one-photo piece has no extra photos", async () => {
    const id = await published("2098-01-01T00:00:00Z");
    expect((await getPublishedWork(db, id, null))?.extraImages).toEqual([]);
  });

  it("records upload tickets and sees the uploaded object", async () => {
    const { path } = await submitted();
    expect(await pendingObjectInfo(db, path)).toEqual({ size: PNG.length, mimetype: "image/png" });
    expect(await countRecentSubmissions(db, ipHash)).toBeGreaterThanOrEqual(1);
    expect(await countPending(db)).toBeGreaterThanOrEqual(1);
  });

  it("pages the feed newest first, marks given, filters by badge", async () => {
    const a = await published("2099-02-01T00:00:03Z");
    const b = await published("2099-02-01T00:00:02Z", "open_to_projects");
    const c = await published("2099-02-01T00:00:01Z");
    const fan = randomUUID();
    await toggleFry(db, { workId: b, fanId: fan, ipHash, on: true });

    // Start just above this test's rows so other suites' rows (or leftovers) never interleave.
    const start = { ts: "2099-02-01T00:00:04Z", id: "ffffffff-ffff-ffff-ffff-ffffffffffff" };
    const first = await listFeed(db, { cursor: start, onlyAvailable: false, fanId: fan, limit: 2 });
    expect(first.works.map((w) => w.id)).toEqual([a, b]);
    expect(first.works[1]).toMatchObject({ given: true, friesCount: 1 });
    expect(first.works[0]).not.toHaveProperty("creatorEmail");

    const second = await listFeed(db, {
      cursor: decodeCursor(first.nextCursor), onlyAvailable: false, fanId: fan, limit: 1,
    });
    expect(second.works.map((w) => w.id)).toEqual([c]);

    const available = await listFeed(db, { cursor: start, onlyAvailable: true, fanId: null, limit: 1 });
    expect(available.works[0].id).toBe(b);

    expect((await getPublishedWork(db, b, fan))?.given).toBe(true);
  });

  it("approve moves the image to the public bucket; hide moves it back", async () => {
    const { id, path } = await submitted("aprobar");
    expect(await getPublishedWork(db, id, null)).toBeNull();

    expect(await approveWork(db, id)).toBe(true);
    expect(await approveWork(db, id)).toBe(false);
    expect((await db.storage.from(PUBLIC_BUCKET).download(path)).error).toBeNull();
    expect((await db.storage.from(PENDING_BUCKET).download(path)).error).not.toBeNull();
    const work = await getPublishedWork(db, id, null);
    expect(work?.imageUrl).toContain(`/storage/v1/object/public/vitrina/${path}`);

    expect(await hideWork(db, id)).toBe(true);
    expect(await getPublishedWork(db, id, null)).toBeNull();
    expect((await db.storage.from(PENDING_BUCKET).download(path)).error).toBeNull();
    const rejected = await listWorksByStatus(db, "rejected");
    const row = rejected.find((w) => w.id === id);
    expect(row?.creatorEmail).toBe("ana@ejemplo.com");
    expect(row?.imageUrl).toMatch(/token=/);
  });

  it("approve re-encodes: EXIF/GPS stripped, orientation applied, long edge capped, ICC kept", async () => {
    // 3000×1200 stored with EXIF orientation 6 (rotate 90°) → shown as 1200×3000.
    const body = await sharp({ create: { width: 3000, height: 1200, channels: 3, background: { r: 210, g: 20, b: 50 } } })
      .jpeg()
      .withMetadata({ orientation: 6, exif: { IFD0: { Copyright: "x" } } })
      .toBuffer();
    const before = await sharp(body).metadata();
    expect(before.exif).toBeDefined();
    expect(before.icc).toBeDefined();

    const { id, path } = await submitted("exif", { body, ext: "jpg", mime: "image/jpeg" });
    expect(await approveWork(db, id)).toBe(true);

    const { data: blob, error } = await db.storage.from(PUBLIC_BUCKET).download(path);
    expect(error).toBeNull();
    const meta = await sharp(Buffer.from(await blob!.arrayBuffer())).metadata();
    expect(meta.format).toBe("jpeg");
    expect(meta.exif).toBeUndefined();
    expect(meta.orientation).toBeUndefined();
    expect(meta.icc).toBeDefined();
    expect(Math.max(meta.width, meta.height)).toBeLessThanOrEqual(PUBLIC_MAX_EDGE);
    expect([meta.width, meta.height]).toEqual([1024, 2560]);

    const { data: row } = await db.from("vitrina_works").select("image_width,image_height").eq("id", id).single();
    expect(row).toEqual({ image_width: meta.width, image_height: meta.height });

    const { data: listed } = await db.storage.from(PUBLIC_BUCKET).list("", { search: path, limit: 10 });
    expect(listed?.find((o) => o.name === path)?.metadata?.cacheControl).toBe("max-age=60");
  });

  it("reject only from pending; delete removes row and image", async () => {
    const { id, path } = await submitted("borrar");
    expect(await rejectWork(db, id)).toBe(true);
    expect(await rejectWork(db, id)).toBe(false);
    expect(await deleteWork(db, id)).toBe(true);
    expect(await deleteWork(db, id)).toBe(false);
    expect((await db.storage.from(PENDING_BUCKET).download(path)).error).not.toBeNull();
    expect(await ticketExists(path)).toBe(false);
  });

  it("approve retries cleanly when the image was already moved", async () => {
    const { id, path } = await submitted("mitad");
    const { data: blob } = await db.storage.from(PENDING_BUCKET).download(path);
    await db.storage.from(PUBLIC_BUCKET).upload(path, blob as Blob, { contentType: "image/png" });
    await db.storage.from(PENDING_BUCKET).remove([path]);

    expect(await approveWork(db, id)).toBe(true);
    const work = await getPublishedWork(db, id, null);
    expect(work?.id).toBe(id);
    expect((await db.storage.from(PUBLIC_BUCKET).download(path)).error).toBeNull();
  });

  it("fails loudly when the image is in neither bucket", async () => {
    const { id, path } = await submitted("perdida");
    await db.storage.from(PENDING_BUCKET).remove([path]);
    await expect(approveWork(db, id)).rejects.toBeDefined();
    const { data } = await db.from("vitrina_works").select("status").eq("id", id).single();
    expect(data?.status).toBe("pending");
  });

  it("a transition that loses the race returns false and leaves the row alone", async () => {
    const { id, path } = await submitted("carrera");
    expect(await approveWork(db, id)).toBe(true);
    expect(await rejectWork(db, id)).toBe(false);
    const { data } = await db.from("vitrina_works").select("status").eq("id", id).single();
    expect(data?.status).toBe("published");
    expect((await db.storage.from(PUBLIC_BUCKET).download(path)).error).toBeNull();

    // Stale view: the row is published but the caller still thinks it is pending.
    const realFrom = db.from.bind(db);
    let first = true;
    const stale = { storage: db.storage, from: (table: string) => {
      const builder = realFrom(table);
      if (table === "vitrina_works" && first) {
        first = false;
        const original = builder.select.bind(builder);
        builder.select = ((...args: Parameters<typeof original>) => {
          const q = original(...args);
          q.maybeSingle = (async () => ({ data: { status: "pending", image_path: path, extra_images: [] }, error: null })) as never;
          return q;
        }) as never;
      }
      return builder;
    } } as unknown as SupabaseClient;
    expect(await rejectWork(stale, id)).toBe(false);
    const { data: after } = await db.from("vitrina_works").select("status").eq("id", id).single();
    expect(after?.status).toBe("published");
  });

  it("delete throws and keeps the row when an image cannot be removed", async () => {
    const { id } = await submitted("atascada");
    const failing = {
      from: db.from.bind(db),
      storage: {
        from: (bucket: string) =>
          bucket === PUBLIC_BUCKET
            ? { remove: async () => ({ data: null, error: new Error("storage down") }) }
            : db.storage.from(bucket),
      },
    } as unknown as SupabaseClient;
    await expect(deleteWork(failing, id)).rejects.toThrow("storage down");
    const { data } = await db.from("vitrina_works").select("id").eq("id", id).maybeSingle();
    expect(data?.id).toBe(id);
    expect(await deleteWork(db, id)).toBe(true);
  });
});
