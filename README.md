# whatsupm

**WA Mimic Studio** — WhatsApp Mimic Chat Studio with live Mobile (**Android** & **iOS**) and **WhatsApp Web** desktop previews, Light / Dark / OLED / Dark Glass / Light Glass themes, live system clock sync, and offline high-DPI PNG screenshot export.

## Architecture: Thin Shared HTML + Private GitHub Core

Instead of resending a heavy standalone file every time code changes, you share **one lightweight HTML loader file** (`whatsapp-mimic-chat.html`, ~14 KB). When your partner opens that `.html` file locally in any browser:

1. **Instant Non-Blocking Boot**: If a verified bundle is cached in browser `localStorage`, the app renders immediately without stalling—even offline.
2. **Background GitHub Sync**: The loader checks the private repository (`i4uzats011-max/whatsupm`, branch `main`) for new commits, downloads and verifies all 4 core modules (`app-styles.css`, `app-markup.html`, `app-core.js`, `assets/doodle-dark.png`) atomically before updating cache/UI.
3. **Top Refresh / Verify Button (`🔄 Synced (4/4)`)**: Shows live sync status and commit SHA, lets anyone manually pull updates (`Refresh & Verify Now`), and confirms `4/4` modules loaded cleanly.

## First-Time Private Repo Setup (Partner Guide / पार्टनर गाइड)

Because `i4uzats011-max/whatsupm` is a **private repository**, each browser needs a **Read-Only Fine-Grained Personal Access Token (PAT)** saved once in its local `localStorage` (the token is **never** stored in HTML or GitHub code):

1. Open `github.com/settings/personal-access-tokens/new` (owner account `i4uzats011-max`).
2. Set **Repository access** → **Only select repositories** → `whatsupm`.
3. Under **Permissions → Repository permissions**, set **Contents: Read-only** (leave everything else **No access**).
4. Generate the token and share it securely with your partner (not inside the repo).
5. Partner opens `whatsapp-mimic-chat.html`, clicks **`🔄 Connect GitHub`** (or the Sync Setup prompt), pastes the Read-Only Token once, and clicks **Save & Sync Now**.

### हिंदी में (Short Guide)
1. पार्टनर को `whatsapp-mimic-chat.html` फाइल भेजें और अपने GitHub से केवल `whatsupm` रेपो के लिए **Read-only (`Contents: Read-only`) Fine-Grained Token** बनाकर अलग से दें।
2. पार्टनर अपने ब्राउज़र में `whatsapp-mimic-chat.html` खोलेगा (कोई लिंक या होस्टिंग की ज़रूरत नहीं)।
3. पहली बार **GitHub Sync** बॉक्स में टोकन पेस्ट करके **Save & Sync Now** दबाते ही पूरा ऐप लोड होकर सेव हो जाएगा।
4. आगे से जब भी कोड GitHub पर अपडेट होगा, फाइल बैकग्राउंड में ऑटो-अपडेट लेगी और ऊपर **`🔄 Synced (4/4)`** बटन से कभी भी नया कोड रीफ्रेश व वेरिफाई किया जा सकेगा।

## Repository Modules

- `whatsapp-mimic-chat.html` / `index.html` — Lightweight thin client loader (~14 KB, shareable offline file)
- `version.json` — Release manifest and required module list
- `app-styles.css` — Complete Studio, Android, iOS, Glass, and WhatsApp Web styles
- `app-markup.html` — Studio builder UI and dual phone/web preview markup
- `app-core.js` — State engine, live system clock sync, theme resolver, and Canvas PNG exporter
- `assets/doodle-dark.png` — Cleaned transparent WhatsApp doodle tile for dark themes
- `assets/doodle-light.png` — Cleaned transparent WhatsApp doodle tile for light themes
