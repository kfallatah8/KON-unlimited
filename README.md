# KON team playbook site

Encrypted team playbook served behind a team code. Not part of the public website. Deployed to its own Vercel project (kon-playbook).
- /articulate → kon-articulate.vercel.app (daily academic lessons), button above الأكاديمية
- v2 (branch kon-playbook-v2): new shell, key in env PLAYBOOK_KEY_V2, source /mnt/project-files/kon-playbook-v2 (python3 -I build.py)

## v3: the installable app (2027-01-01)

- `public/` holds the app files Vercel serves before the rewrites: `manifest.webmanifest`, `sw.js`, `version.json`, `icons/`, `splash/`.
- Scripts are requested as `name.js?v=<build>`; `api/serve.js` lets the phone keep those, and the page itself is always fetched fresh.
- `sw.js` keeps the shell, the fonts and the last team record on the device, so the app opens with weak or no signal. Saves made offline wait in the page's outbox and upload when the signal returns.
- `version.json` carries the build id; an open app offers "حدّث" when it differs.
