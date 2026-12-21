import subprocess,sys
base=subprocess.run(['git','-C','/home/user/kon-3d-viewer','show','e4991bf:index.html'],capture_output=True).stdout.decode('utf8')
css=open('/home/user/src/v14.css',encoding='utf8').read(); js=open('/home/user/src/v14.js',encoding='utf8').read()
i=base.index('</style>'); base=base[:i]+css+base[i:]
tail='\n}\n</script>\n</body></html>'
assert base.rstrip().endswith(tail.strip()), repr(base[-80:])
k=base.rindex('\n}\n</script>')
base=base[:k]+'\n'+js+base[k:]
base=base.replace('<meta name="theme-color" content="#ebe9e4">','<meta name="theme-color" content="#101114">',1)
base=base.replace('<link rel="preconnect" href="https://fonts.googleapis.com">','<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>',1)
open('/home/user/kon-3d-viewer/index.html','w',encoding='utf8').write(base)
print('built',len(base))
