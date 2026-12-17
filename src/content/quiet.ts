// Copy for «هدوء / Quiet» homepage (branch kon-quiet): old money, effortless, a little mysterious.
// Built on the «الكشف» copy (reveal.ts): khalid's headline line is kept word for word, numbers,
// cases, services and the founder's words still come from site.ts untouched. What changed is the
// voice around them: fewer words, no "free" in the headline action, and a few lines that only
// show to those who look closer. White dialect, short lines, no full stop at the end of display lines.
import { reveal, type RevealCopy } from './reveal'

export interface QuietCopy {
  hero: {
    kicker: string
    title: [string, string]
    sub: string
    cta: string
    micro: string
    whisper: string
    scroll: string
  }
  ledger: RevealCopy['proof']
  lens: RevealCopy['lens'] & { n: string }
  work: RevealCopy['work'] & { n: string }
  method: RevealCopy['method'] & { n: string }
  services: { eyebrow: string; n: string }
  founder: { eyebrow: string; n: string; sign: string; role: string }
  finale: { kicker: string; cta: string }
  seal: string
}

const ar: QuietCopy = {
  hero: {
    kicker: 'القراءة الثانية لمشروعك',
    title: ['مو كل قيمة', 'تبان من أول نظرة'],
    sub: 'نقرأ عميلك وفريقك وقراراتك قراءة ثانية، ونطلّع لك الربح اللي ما كان ينشاف',
    cta: 'اطلب جلسة خاصة',
    micro: '30 دقيقة · بدون أي التزام',
    whisper: 'بعض الأشياء تبان بس لمن يقرّب',
    scroll: 'انزل',
  },
  ledger: reveal.ar.proof,
  lens: { ...reveal.ar.lens, n: '١' },
  work: { ...reveal.ar.work, n: '٢' },
  method: { ...reveal.ar.method, n: '٣' },
  services: { eyebrow: 'خدماتنا', n: '٤' },
  founder: { eyebrow: 'كلمة المؤسس', n: '٥', sign: 'خالد', role: 'مؤسس KON Unlimited' },
  finale: { kicker: 'بهدوء', cta: 'اطلب جلسة خاصة' },
  seal: 'KON UNLIMITED · ANY CHALLENGE · ANY WAY · ANYWHERE · ',
}

const en: QuietCopy = {
  hero: {
    kicker: 'A second reading of your business',
    title: ['Not all value', 'shows at first glance'],
    sub: 'We take a second reading of your customers, your team and your decisions, and bring out the profit nobody could see',
    cta: 'Request a private session',
    micro: '30 minutes · No commitment',
    whisper: 'Some things only show to those who look closer',
    scroll: 'Scroll',
  },
  ledger: reveal.en.proof,
  lens: { ...reveal.en.lens, n: 'I' },
  work: { ...reveal.en.work, n: 'II' },
  method: { ...reveal.en.method, n: 'III' },
  services: { eyebrow: 'Services', n: 'IV' },
  founder: { eyebrow: 'A note from the founder', n: 'V', sign: 'Khalid', role: 'Founder, KON Unlimited' },
  finale: { kicker: 'Quietly', cta: 'Request a private session' },
  seal: 'KON UNLIMITED · ANY CHALLENGE · ANY WAY · ANYWHERE · ',
}

export const quiet: Record<'ar' | 'en', QuietCopy> = { ar, en }
