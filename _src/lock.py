"""Lock a team page with the KON code screen. python3 -I lock.py <src.html> <out.html> <storage-key>"""
import sys, re
sys.path.insert(0, '/mnt/project-files/kon-royal')
import reskin
src, out, key = sys.argv[1:4]
html = open(src, encoding='utf-8').read()
title = re.search(r'<title>(.*?)</title>', html, re.S).group(1)
S, I, C = reskin.encrypt(html, '8888')
open(out, 'w', encoding='utf-8').write(reskin.gate(title, S, I, C, True, key).replace('<main>', '<main class="kon-royal-gate">'))
print('locked', out, len(html))
