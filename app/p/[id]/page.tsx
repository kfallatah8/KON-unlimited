import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { isAuthed } from "@/lib/auth";
import { readProof, publicView } from "@/lib/proof";
import ProofView from "@/components/ProofView";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const s = await readProof((await params).id);
  return { title: s ? `أعمال مقترحة لـ ${s.brand || "علامتكم"} · كُن` : "كُن", robots: { index: false, follow: false } };
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const s = await readProof((await params).id);
  if (!s) notFound();
  return <ProofView initial={publicView(s)} team={await isAuthed()} />;
}
