"use client";
import { useEffect, useState, useCallback } from "react";

/* Agency data lives in the browser for this phase (demo-grade, per device).
   Phase 2 moves the same shapes to Supabase with one schema per agency + RLS. */

export type Stage = "brief" | "concept" | "production" | "review" | "approved" | "live";
export const STAGES: { id: Stage; label: string }[] = [
  { id: "brief", label: "بريف" },
  { id: "concept", label: "فكرة" },
  { id: "production", label: "إنتاج" },
  { id: "review", label: "عند العميل" },
  { id: "approved", label: "معتمد" },
  { id: "live", label: "منشور" },
];

export type Client = {
  id: string; name: string; sector: string; contact: string; retainer: number; // SAR / month
  palette: string[]; tone: string; rules: string; logo?: string; products: string[]; // blob urls
  plan: "payg" | "studio" | "agency"; credits: number; // SAR prepaid credit
};
export type Project = {
  id: string; clientId: string; title: string; stage: Stage; due: string; owner: string; channel: string; notes: string;
};
export type Asset = {
  id: string; clientId?: string; projectId?: string; kind: "still" | "video" | "card"; url: string; title: string;
  at: string; priceSar: number; costUsd: number; status: "draft" | "sent" | "approved" | "changes"; comment?: string;
};
export type Member = { id: string; name: string; role: string; load: number };

export type DB = { v: 1; agency: string; clients: Client[]; projects: Project[]; assets: Asset[]; team: Member[] };

const KEY = "marsam-db-v1";
const uid = () => Math.random().toString(36).slice(2, 10);
const inDays = (d: number) => new Date(Date.now() + d * 864e5).toISOString().slice(0, 10);

export const PRICE = { still2k: 5, still4k: 9, videoDraft: 19, videoCinema: 49, videoMotion: 35, card: 0 };
/** Done-for-you prices for brands on a proof page (proposals, SAR). The brand only pays for what it likes. */
export const RETAIL = { still: 50, video: 80, video4k: 149, pack4: 170, campaign: 390, catalogPiece: 35 };
/** Cheapest total for a selection: packs of 4 stills and a campaign bundle (4 stills + 2 videos) applied automatically. */
export function retailTotal(stills: number, videos: number) {
  let best = stills * RETAIL.still + videos * RETAIL.video;
  for (let camp = 0; camp * 4 <= stills + 4 && camp * 2 <= videos + 2; camp++) {
    const s = Math.max(0, stills - camp * 4), v = Math.max(0, videos - camp * 2);
    const total = camp * RETAIL.campaign + Math.floor(s / 4) * RETAIL.pack4 + (s % 4) * RETAIL.still + v * RETAIL.video;
    best = Math.min(best, total);
  }
  return best;
}

function seed(): DB {
  const c1 = uid(), c2 = uid(), c3 = uid();
  return {
    v: 1,
    agency: "وكالة تجريبية",
    clients: [
      { id: c1, name: "دار عنبر للعطور", sector: "perfume", contact: "مدير التسويق", retainer: 14000, palette: ["#1B1410", "#B88A4A", "#EFE6D8"], tone: "هادئ وفاخر بدون مبالغة", rules: "لا ذهب لامع ولا زخارف مزدحمة\nالعبوة دائما بطلة المشهد", products: [], plan: "agency", credits: 600 },
      { id: c2, name: "بن الحارة", sector: "cafe", contact: "المالك", retainer: 6500, palette: ["#2B1D14", "#D9C3A5", "#6E8B5E"], tone: "قريب ودافئ وحارتي", rules: "صور حقيقية للمحل والناس\nلا خطوط مزخرفة", products: [], plan: "studio", credits: 250 },
      { id: c3, name: "صفاء للعناية", sector: "beauty", contact: "مسؤولة البراند", retainer: 9000, palette: ["#F4EDE6", "#C9A9A6", "#3E3A39"], tone: "ناعم وواثق وعلمي", rules: "لا وعود طبية\nبشرة حقيقية بدون فلتر", products: [], plan: "payg", credits: 0 },
    ],
    projects: [
      { id: uid(), clientId: c1, title: "إطلاق عطر الشتاء", stage: "production", due: inDays(6), owner: "ريم", channel: "سناب + انستقرام", notes: "تشويق 3 أيام ثم الكشف" },
      { id: uid(), clientId: c1, title: "حملة يوم التأسيس", stage: "brief", due: inDays(40), owner: "خالد", channel: "كل القنوات", notes: "" },
      { id: uid(), clientId: c2, title: "محتوى ديسمبر", stage: "review", due: inDays(2), owner: "سارة", channel: "تيك توك", notes: "12 فيديو قصير" },
      { id: uid(), clientId: c3, title: "سيروم فيتامين سي", stage: "concept", due: inDays(10), owner: "ريم", channel: "انستقرام + متجر", notes: "صور متجر + UGC" },
    ],
    assets: [],
    team: [
      { id: uid(), name: "ريم", role: "مديرة حسابات", load: 82 },
      { id: uid(), name: "سارة", role: "صانعة محتوى", load: 64 },
      { id: uid(), name: "خالد", role: "مدير إبداعي", load: 45 },
    ],
  };
}

function load(): DB {
  if (typeof window === "undefined") return seed();
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DB;
  } catch {}
  const s = seed();
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}

export function useDB() {
  const [db, setDb] = useState<DB | null>(null);
  useEffect(() => { setDb(load()); }, []);
  const save = useCallback((fn: (d: DB) => DB | void) => {
    setDb((prev) => {
      const base = prev ? structuredClone(prev) : load();
      const next = (fn(base) || base) as DB;
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }, []);
  const reset = useCallback(() => { const s = seed(); localStorage.setItem(KEY, JSON.stringify(s)); setDb(s); }, []);
  return { db, save, reset, uid };
}

export { uid };
