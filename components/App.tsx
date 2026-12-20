"use client";
import { useEffect, useState } from "react";
import { useDB } from "@/lib/store";
import Studio from "./Studio";
import { Today, Clients, Projects, Review, Billing } from "./OS";
import About from "./About";

export type Tab = "today" | "studio" | "clients" | "projects" | "review" | "billing" | "about";

const I = {
  today: <path d="M4 5h16M4 12h10M4 19h7" />,
  studio: <><circle cx="12" cy="12" r="3.2" /><path d="M3 8.5 6 5h12l3 3.5v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" /></>,
  clients: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c1.6.6 2.6 2.4 3 5" /></>,
  projects: <><rect x="3" y="4" width="5" height="16" rx="1.2" /><rect x="10" y="4" width="5" height="11" rx="1.2" /><rect x="17" y="4" width="4" height="7" rx="1.2" /></>,
  review: <><path d="M4 12.5 9 17l11-11" /></>,
  billing: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
};
const LABEL: Record<Tab, string> = { today: "اليوم", studio: "الاستوديو", clients: "العملاء", projects: "المشاريع", review: "المراجعة", billing: "الفوترة", about: "عن النظام" };
const Icon = ({ k }: { k: Tab }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{I[k]}</svg>;

export default function App() {
  const { db, save, reset } = useDB();
  const [tab, setTab] = useState<Tab>("studio");
  const [focusClient, setFocusClient] = useState<string | undefined>();
  const [toast, setToast] = useState("");
  useEffect(() => { const h = location.hash.slice(1) as Tab; if (h in LABEL) setTab(h); }, []);
  useEffect(() => { history.replaceState(null, "", "#" + tab); window.scrollTo({ top: 0 }); }, [tab]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3200); return () => clearTimeout(t); }, [toast]);
  if (!db) return null;

  const go = (t: Tab, clientId?: string) => { setFocusClient(clientId); setTab(t); };
  const props = { db, save, go, notify: setToast };

  return (
    <div className="shell">
      <aside className="rail">
        <div className="brand"><b>كُن</b><span>مرسم الوكالة</span></div>
        {(Object.keys(LABEL) as Tab[]).map((k) => (
          <button key={k} className={"nav" + (tab === k ? " on" : "")} onClick={() => go(k)}><Icon k={k} />{LABEL[k]}</button>
        ))}
        <div className="foot">{db.agency}<br /><button className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => { if (confirm("ترجع البيانات التجريبية من البداية؟")) reset(); }}>بيانات تجريبية جديدة</button></div>
      </aside>
      <main className="main">
        {tab === "today" && <Today {...props} />}
        {tab === "studio" && <Studio {...props} clientId={focusClient} />}
        {tab === "clients" && <Clients {...props} />}
        {tab === "projects" && <Projects {...props} />}
        {tab === "review" && <Review {...props} />}
        {tab === "billing" && <Billing {...props} />}
        {tab === "about" && <About />}
      </main>
      <nav className="tabbar">
        {(["today", "studio", "clients", "projects", "review", "billing"] as Tab[]).map((k) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)}><Icon k={k} />{LABEL[k]}</button>
        ))}
      </nav>
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
