// Candidate invitations. Add a new key for each candidate, the link is /<key>
export const CANDIDATES = {
  ammar: {
    first: 'عمار',
    full: 'عمار عبدالقادر تكر',
    role: 'مدير المشاريع',
    roleEn: 'Project Manager',
    round: 'المقابلة الثانية',
    dayAr: 'الاثنين 21 ديسمبر 2026',
    timeAr: '9:00 صباحا',
    startUtc: '20261221T060000Z',
    endUtc: '20261221T070000Z',
    placeAr: 'المكتب الرئيسي · المدينة المنورة',
    mapUrl: ''
  }
};
export const OPEN = {
  first: '',
  full: '',
  role: 'فرص العمل في كُن',
  roleEn: 'Careers at KON',
  round: 'طلب انضمام',
  dayAr: '', timeAr: '', startUtc: '', endUtc: '', placeAr: '', mapUrl: ''
};
export function cfgFor(slug) {
  const s = String(slug || '').toLowerCase().replace(/[^a-z0-9-]/g, '').slice(0, 40);
  if (s && CANDIDATES[s]) return { slug: s, invited: true, ...CANDIDATES[s] };
  return { slug: 'open', invited: false, ...OPEN };
}
