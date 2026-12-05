# KURDISH DENT — daily runbook

Approved plan (Claude Docs doc `25112153-7e21-4686-95a6-adb27d2545cb`, approved by the owner on 2026-11-27): 1 image (13:30 Erbil) + 1 Reel (20:30 Erbil) per day, 2026-11-28 → 2026-12-27. Mode (owner's instruction, 2026-11-27): the owner approves the MONTHLY PLAN once; that approval covers every post in it. Produce posts DAILY (one day at a time, the next day's two posts), and schedule them without asking again. Never post anything that is not in the approved plan.

Per day in the batch:
1. Read that day's two plan rows (headline + key points). Write only what the plan says; no clinic names, prices, invented statistics or treatment promises. Natural, catchy Sorani.
2. Image: `kit/render_post.py` spec. Rotate styles poster → cards → bignum → poster…; use `myth` for myth/“true or false” topics.
3. Reel (NEW STYLE from 2026-11-28, see bottom): one-minute 3D explainer built from `kit/scene3d_cavity.html` as the template, with a NEW scene per day following the plan's 🎬 note for that Reel (different models, camera moves, palette, widgets; never reuse the same scene). Voice: narration 350–450 characters (credit budget). Old 20 s style below is retired:
   (old) voice script ≤ 230 characters (Sorani, eleven_v4 tags like [warmly] [excited]), ElevenLabs `creative_generate_speech`, voice `gMB389pj77Qe5nErWNjd`, model `eleven_v4`, generations_count 1 (check `account_get_usage` first; skip voice if credits are short). Get the mp3 with `creative_get_generations` → `full_res_url` → curl. Then `kit/render_reel.py` spec with `"voice"`, 5 scenes (hook, key fact, detail, takeaway, end card), gradient backgrounds, different `seed` each day.
4. Decrypt font: `openssl enc -d -aes-256-cbc -pbkdf2 -in kit/Rabar_021.ttf.enc -out kit/Rabar_021.ttf -pass pass:<key from the session>` (never commit the decrypted font).
5. Commit media to `media/<date>/post.jpg` and `media/<date>/reel.mp4`, push, then vidIQ: `vidiq_upload_image` / `vidiq_video_upload` with the raw.githubusercontent.com URL; `vidiq_social_post_draft_create` for Instagram account `40388390387443020` with `publishAt` `<date>T13:30:00+03:00` (image) and `<date>T20:30:00+03:00` (Reel). Caption: hook line, 1–2 lines, CTA, hashtags `#ددان #تەندروستی_ددان #kurdishdent #کوردستان`.
6. Schedule both drafts right away with `vidiq_social_post_publish` (covered by the approved monthly plan). Post a one-line note in the chat with what was scheduled.
7. Chain: `send_later` for the next day ~10:43 Erbil to prepare the following day. Near the end of the month (~12-25), write next month's plan doc and ask the owner once to approve it.

TikTok (connected 2026-11-27, account "KURDISH DENT", platformAccountId `_000qRAJIHTKORRwTrskpi9PHs2hyfxBh7bc`; never post to "پەیامی تەندروستی"): post BOTH the image (photo post, `title` ≤ 90 chars = headline, `autoAddMusic` true) and the Reel (`isAiGenerated` true, AI voice) at the same times as Instagram. Owner's fixed choices: `privacyLevel` PUBLIC_TO_EVERYONE, `allowComment` true, `musicUsageConfirmed` true. Use a separate draft per platform post.

## Reel style upgrade (owner, 2026-11-28)
Owner wants Reels ≥ 1 minute, professional 3D, with each thing shown clearly as it is mentioned. Template: `kit/scene3d_cavity.html` (three.js + bloom, cross-section labels with leader lines, captions, info panels), rendered by `kit/rend.py` (timeline warped to the voice's sentence pauses via ffmpeg silencedetect) and mixed by `kit/mix.py` (music.py + ducking + CC0 SFX). Serve the scene folder with `python3 -m http.server 8765`; needs node_modules/three, Rabar_021.ttf and unb800.woff2 next to it. Encode at ~6.5 Mbps (grain makes CRF files huge; GitHub limit 100 MB). A 60 s voice costs ~880 ElevenLabs credits.

Plan doc updated 2026-11-28 (owner asked): every Reel ≥ 1 min, 3D, unique; each Reel row carries a 🎬 scene note. Budget: ElevenLabs free tier ≈ 3,600 characters left until the reset (~2026-12-27), then 10,000 per month. Keep narration short (~400 chars) and spend it on Reels in plan order; when credits run out, render the Reel with captions + music + SFX only. Nov 29 Reel was produced in the old style and is already scheduled: on the Nov 29 run, rebuild it in 3D and swap it into the scheduled drafts (vidiq_social_post_draft_update with replaceScheduled) before 20:30.

## Owner rules added 2026-11-28 (late)
- WORDING (owner clarified): «فڵچە» is only the TOOL (the toothbrush) and is fine as a noun («فڵچەی نەرم», «فڵچەی ددان»). The ACTION is never «فڵچەکردن» / «فڵچە بکە» / «فڵچە بە ...»; always «شوشتن»: «ددانەکانت بشۆ», «شوشتنی ددان», «ددان شوشتن». Applies to captions, voice scripts, images and post text. Fix plan rows that use the action form at production time.
- IMAGE POSTS are now CAROUSELS (several slides, 1080x1350), in the same 3D style as the Reels: cover with hook + swipe cue, one slide per point with a 3D model and leader-line labels, a "what to do" slide, end card. Template `kit/carousel3d.html` (call `slide(n)`), renderer `kit/render_carousel.py`. Instagram: one draft with all slide images as media. TikTok: photo post with all slides.
- QUALITY: owner said the first 3D video looked bad. Composer uses an MSAA render target (samples 8) and the film grain is static and faint now. Render frames as JPEG q≥95 and encode H.264 with `-preset slow -crf 17 -tune animation` (check size < 95 MB for GitHub; if bigger, use `-maxrate 14M -bufsize 28M`). Always check a few full-size frames before posting.

## 3D engine (from 2026-11-29)
- `kit/lib.js` + `kit/base.css`: shared stage (renderer, MSAA composer, bloom, animated bg, dust), tooth/gum builders (`molar`, `incisor(add,rootLen)`, `gumMat`, `toothbrush`, `bacteriaChain`, `blob`), overlay helpers (`show`, `anchor` leader-line labels, captions, progress) and `run()` timeline. Each Reel is its own `kit/reelMMDD.html` (copy `reel29.html` / `reel30.html` as a starting point; serve all of kit/ beside node_modules/three, Rabar_021.ttf, unb800.woff2 in /home/claude/v3d).
- Voice: write ~400-char script with `...` between sentences, one take. Find sentence starts with `ffmpeg -af silencedetect=noise=-36dB:d=0.3`. Place each sentence at its scene start + 0.3 s via `mix2.py` (config like `kit/mix_reel29.json`), scenes ~7–12 s each, total 60 s.
- Check: `shots2.py page t1,t2,... outdir` + `sheet.py` → look at every scene; fix overlaps, hidden models, truncated labels BEFORE rendering.
- Render: two `rend2.py` workers (frames 0–899, 900–1799), ~25 min. Encode `-preset slow -crf 17 -tune animation` (~30 MB). Look at 2–4 full-size frames from the MP4 before posting.

- End card: keep the hero tooth at y≈0.95, scale ≈1.05 so it never covers the "kurdish dent" title; keep props ≥80 px inside the frame edges. A fix in one scene can be re-rendered for just that frame range (rend2.py f0 f1) and re-encoded.

- Yellow/orange subjects (lemon, fruit): AgX tone mapping washes them out; set S.renderer.toneMapping=THREE.ACESFilmicToneMapping (exposure 0.9) for that scene/carousel.


## Silent reels (ElevenLabs credits used up until ~Dec 27)
- Fill `CAPS=[[t,'text <b>highlight</b>'],...]` in the reel page; captions render at bottom:190px. Keep 2–3 s+ per caption.
- mix.json: `"voice":"silence.wav","segs":[],"mgain":2.8` (silence.wav: `ffmpeg -f lavfi -i anullsrc=r=48000:cl=stereo -t 1 silence.wav`).
- Encode with `-af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 48000` so music-only audio isn't quiet.
- rend2.py ranges are end-exclusive: 0 900 and 900 1800.
