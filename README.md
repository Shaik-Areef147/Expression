# BINDU – 2am Drone Show 🌙

A 3-scene animated website (9:16 story style, works on phone + desktop):

1. **"My brain at 2am"** – code typing on a tilted laptop
2. **"And somehow it turned interesting.."** – drone dots swarm → glowing globe → burst → form **your photo** + the name **BINDU**, with fireworks
3. **Moon + paper sign** – "comment PROMPT to get the link" → chat bubble → "follow for more" → green "following"

No build step, no dependencies in the browser. Flask only serves the files.

## Run locally
```bash
pip install -r requirements.txt
python app.py            # http://localhost:5000
```
Handy URL options: `/?name=ANITHA`, `/?keyword=LINK`, `/?t=12` (jump to a second).
Controls: tap left/right = prev/next scene, tap middle (or Space) = pause, **R** = replay.

## Change things
| What | Where |
|---|---|
| Name on the drones | `CONFIG.name` at the top of `static/js/app.js` (or `?name=`) |
| "PROMPT" word / all texts | `CONFIG` in `static/js/app.js` |
| Photo | replace `static/img/bindu_cutout.png` (transparent PNG, ~720px wide). Any photo works: `python tools/make_cutout.py my.jpg` makes the cut-out; or just replace `static/img/bindu.jpg` and delete the cutout (a soft oval mask is used) |
| Timing | `SC` array in `app.js` |

## Deploy – Render (free)
1. Push this folder to a GitHub repo (`git init && git add . && git commit -m "bindu show" && git branch -M main && git remote add origin <repo-url> && git push -u origin main`).
2. Render → **New → Blueprint** (uses `render.yaml`) → pick the repo → Apply.
   *Or* New → Web Service: Build `pip install -r requirements.txt`, Start `gunicorn app:app`.
3. Open the `onrender.com` link.

## Deploy – PythonAnywhere
1. Upload the folder (or `git clone`) to `/home/YOUR_USERNAME/bindu_show`.
2. Web tab → Add new web app → **Manual configuration** (Python 3.10+) → set *Source code* to that folder.
3. Open the WSGI file, paste the contents of `wsgi_pythonanywhere.py` (fix the username) → Reload.
4. In a Bash console: `pip install --user flask` if Flask is missing.

## Deploy – static hosts (Netlify / GitHub Pages / Cloudflare Pages)
Publish the **`static`** folder (`netlify.toml` is included). No server needed.
