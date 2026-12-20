import { cfgFor } from './_lib/cfg.js';
export default function handler(req, res) {
  const url = new URL(req.url, 'http://x');
  const c = cfgFor(url.searchParams.get('slug'));
  if (!c.invited || !c.startUtc) { res.statusCode = 404; return res.end('not found'); }
  const lines = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//KON Unlimited//Talent//AR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    'UID:' + c.slug + '-' + c.startUtc + '@kon-unlimited.com',
    'DTSTAMP:' + new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, ''),
    'DTSTART:' + c.startUtc, 'DTEND:' + c.endUtc,
    'SUMMARY:' + c.round + ' · ' + c.role + ' · كُن',
    'LOCATION:' + c.placeAr.replace(/,/g, '\\,'),
    'DESCRIPTION:' + 'KON Unlimited · ' + c.roleEn + ' interview',
    'BEGIN:VALARM', 'TRIGGER:-PT60M', 'ACTION:DISPLAY', 'DESCRIPTION:KON', 'END:VALARM',
    'END:VEVENT', 'END:VCALENDAR'
  ];
  res.setHeader('Content-Type', 'text/calendar; charset=utf-8');
  res.setHeader('Content-Disposition', 'inline; filename="kon-interview.ics"');
  res.end(lines.join('\r\n'));
}
