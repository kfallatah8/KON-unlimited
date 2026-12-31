s = open('src/solution.js', encoding='utf8').read()
a = s.index('// ---------- hero:'); b = s.index('// ---------- sectors')
s = s[:a] + s[b:]
def R(x, y):
    global s
    assert x in s, x
    s = s.replace(x, y)
R("""  $$('#mvPick button').forEach(x => x.classList.toggle('on', x === b));""",
  """  $$('#mvPick button').forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });""")
R("const go = $('#mvGo'); go.dataset.demo = k; go.href = `/x/${k}?s=page`; go.dataset.title = alt;",
  "const go = $('#wgo'); go.dataset.demo = k; go.href = `/x/${k}?s=page`; go.dataset.title = alt; go.textContent = 'ضعه في مكانك الآن';")
R('`<a class="btn p sm" data-demo="${s.demo}" href="/x/${s.demo}?s=page">جربها حية الحين</a>` : `<a class="btn g sm" href="#start">نبني تجربتك</a>`',
  '`<a class="btn" data-demo="${s.demo}" data-title="${esc(s.name)}" href="/x/${s.demo}?s=page">جربها حية الآن</a>` : `<a class="ghost" href="#start">نبني تجربتك لهذا القطاع</a>`')
R("""<span class="n">${String(i + 1).padStart(2, '0')}</span>""", "")
R("$('#mp').textContent = VERB[k] || VERB.place;",
  "$('#mp').textContent = VERB[k] || VERB.place; $('#mt').textContent = a.dataset.title || 'افتحها من جوالك';")
R("$$('video[data-auto]').forEach", "$$('video[data-auto]:not(.flat video)').forEach")
R("$('#mq').src = qrDataUrl(url, { size: 600, ecl: 'M' });", "$('#mq').src = qrDataUrl(url, { size: 600, ecl: 'M', fg: '#03191c', bg: '#f2ecdd' });")
s += open('src/landing-extra.js', encoding='utf8').read()
open('src/landing.js', 'w', encoding='utf8').write(s)
print('ok')
