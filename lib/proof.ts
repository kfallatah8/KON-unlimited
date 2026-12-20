import { list, put } from "@vercel/blob";
import { readFile } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

/* Proof pages «صفحة العرض»: the brand sees watermarked previews, likes what it wants,
   and pays only for those. Gift mode hands the files over free (outreach, RaaS proof). */

export type ProofItem = { i: number; kind: "still" | "video"; title: string; preview: string; original: string };
export type Proof = {
  id: string; brand: string; mode: "paid" | "gift"; note?: string; whatsapp?: string;
  createdAt: string; items: ProofItem[];
};
export type ProofState = Proof & { liked: number[]; paid: number[] };

export const BLOB_HOST = /^https:\/\/[a-z0-9]+\.public\.blob\.vercel-storage\.com\//i;
export const newId = () => Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => (b % 36).toString(36)).join("");

let wm: Buffer | null = null;
async function watermark() {
  if (!wm) wm = await readFile(path.join(process.cwd(), "assets/wm.png"));
  return wm;
}

/** Downscaled, watermarked JPEG preview of a still. The original URL never reaches the page until paid. */
export async function previewStill(url: string, id: string) {
  const src = Buffer.from(await (await fetch(url)).arrayBuffer());
  const { data, info } = await sharp(src).rotate().resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true }).toBuffer({ resolveWithObject: true });
  const overlay = await sharp(await watermark()).resize({ width: info.width, height: info.height, fit: "cover" }).png().toBuffer();
  const out = await sharp(data).composite([{ input: overlay }]).jpeg({ quality: 78, mozjpeg: true }).toBuffer();
  const b = await put(`proofs/${id}/preview.jpg`, out, { access: "public", addRandomSuffix: true, contentType: "image/jpeg" });
  return b.url;
}

export async function saveProof(p: Proof) {
  await put(`proofs/${p.id}/proof.json`, JSON.stringify(p), { access: "public", addRandomSuffix: true, contentType: "application/json" });
}

export async function readProof(id: string): Promise<ProofState | null> {
  if (!/^[a-z0-9]{8,24}$/.test(id)) return null;
  const r = await list({ prefix: `proofs/${id}/`, limit: 1000 });
  const file = r.blobs.find((b) => /\/proof-[^/]+\.json$/.test(b.pathname) || b.pathname.endsWith("/proof.json"));
  if (!file) return null;
  const p: Proof = await (await fetch(file.url, { cache: "no-store" })).json();
  const nums = (re: RegExp) => r.blobs.map((b) => b.pathname.match(re)?.[1]).filter(Boolean).map(Number);
  return { ...p, liked: nums(/\/like-(\d+)\.json$/), paid: p.mode === "gift" ? p.items.map((x) => x.i) : nums(/\/paid-(\d+)\.json$/) };
}

export async function flag(id: string, kind: "like" | "paid", i: number, on: boolean) {
  const name = `proofs/${id}/${kind}-${i}.json`;
  if (on) await put(name, JSON.stringify({ at: new Date().toISOString() }), { access: "public", addRandomSuffix: false, allowOverwrite: true, contentType: "application/json" });
  else {
    const { del } = await import("@vercel/blob");
    const r = await list({ prefix: name });
    if (r.blobs.length) await del(r.blobs.map((b) => b.url));
  }
}

/** Public view: strip original URLs of anything not paid. */
export function publicView(s: ProofState) {
  return {
    ...s,
    items: s.items.map((x) => ({ ...x, original: s.paid.includes(x.i) ? x.original : "" })),
  };
}
