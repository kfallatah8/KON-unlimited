"use client";
import { useEffect, useState } from "react";
import { useDB } from "@/lib/store";
import Studio from "./Studio";
import { Today, Clients, Projects, Review, Billing } from "./OS";
import About from "./About";
import Results from "./Results";
import Kit from "./Kit";

export type Tab = "today" | "studio" | "results" | "clients" | "projects" | "review" | "kit" | "billing" | "about";

const I = {
  today: <path d="M4 5h16M4 12h10M4 19h7" />,
  studio: <><circle cx="12" cy="12" r="3.2" /><path d="M3 8.5 6 5h12l3 3.5v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z" /></>,
  clients: <><circle cx="9" cy="8" r="3.2" /><path d="M3 19c.8-3.2 3.2-5 6-5s5.2 1.8 6 5M16 5.5a3 3 0 0 1 0 5.5M18 14c1.6.6 2.6 2.4 3 5" /></>,
  projects: <><rect x="3" y="4" width="5" height="16" rx="1.2" /><rect x="10" y="4" width="5" height="11" rx="1.2" /><rect x="17" y="4" width="4" height="7" rx="1.2" /></>,
  review: <><path d="M4 12.5 9 17l11-11" /></>,
  results: <><path d="M4 19V9M10 19V5M16 19v-7M21 19H3" /></>,
  kit: <><path d="M4 6h16v13H4zM9 6V4h6v2M4 11h16" /></>,
  billing: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
  about: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.5" /></>,
};
const LABEL: Record<Tab, string> = { today: "اليوم", studio: "الاستوديو", results: "النتائج", clients: "العملاء", projects: "المشاريع", review: "المراجعة", kit: "المعرفة والأدوات", billing: "الفوترة", about: "عن النظام" };
const Icon = ({ k }: { k: Tab }) => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{I[k]}</svg>;

export default function App() {
  const { db, save, reset } = useDB();
  const [tab, setTab] = useState<Tab>("today");
  const [focusClient, setFocusClient] = useState<string | undefined>();
  const [toast, setToast] = useState("");
  const [more, setMore] = useState(false);
  useEffect(() => { const h = location.hash.slice(1) as Tab; if (h in LABEL) setTab(h); }, []);
  useEffect(() => { history.replaceState(null, "", "#" + tab); window.scrollTo({ top: 0 }); }, [tab]);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(""), 3200); return () => clearTimeout(t); }, [toast]);
  if (!db) return null;

  const go = (t: Tab, clientId?: string) => { setFocusClient(clientId); setTab(t); setMore(false); };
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
        {tab === "results" && <Results key={focusClient || "r"} {...props} clientId={focusClient} />}
        {tab === "kit" && <Kit {...props} />}
        {tab === "clients" && <Clients key={focusClient || "c"} {...props} clientId={focusClient} />}
        {tab === "projects" && <Projects {...props} />}
        {tab === "review" && <Review {...props} />}
        {tab === "billing" && <Billing {...props} />}
        {tab === "about" && <About />}
      </main>
      <nav className="tabbar">
        {(["today", "studio", "results", "review"] as Tab[]).map((k) => (
          <button key={k} className={tab === k ? "on" : ""} onClick={() => go(k)}><Icon k={k} />{LABEL[k]}</button>
        ))}
        <button className={more || ["clients", "projects", "kit", "billing", "about"].includes(tab) ? "on" : ""} onClick={() => setMore(!more)}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="5" cy="12" r="1.4" /><circle cx="12" cy="12" r="1.4" /><circle cx="19" cy="12" r="1.4" /></svg>المزيد</button>
      </nav>
      {more && <div className="sheet" onClick={() => setMore(false)}><div className="sheet-box" onClick={(e) => e.stopPropagation()}>
        {(["clients", "projects", "kit", "billing", "about"] as Tab[]).map((k) => <button key={k} className="nav" onClick={() => go(k)}><Icon k={k} />{LABEL[k]}</button>)}
        <button className="nav" onClick={() => { localStorage.removeItem("marsam-role"); go("today"); }}>تغيير الدور</button>
      </div></div>}
      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}
