# So'z Kartotekasi — ko'p foydalanuvchili IELTS lug'at platformasi

Har bir foydalanuvchi o'z hisobiga (login + parol) kiradi, o'ziga kerakli
so'zlarni kiritadi, AI (Claude) esa har bir so'z uchun avtomatik ravishda
mashqlar yaratadi. Ma'lumotlar **MongoDB Atlas**da (bepul, doimiy bulutli
baza) saqlanadi — server qayta ishga tushsa ham, qayta deploy qilinsa ham
hech narsa o'chib ketmaydi.

**Muhim tamoyil: kodni qo'lda tahrirlashingiz shart emas.** Faqat 2 ta
maxfiy qiymatni (MongoDB manzili va Anthropic API kaliti) Render'ning
veb-sahifasidagi formaga **joylashtirasiz** (kod faylini ochish, yozish
shart emas). Qolgan hamma narsa (JWT kaliti, admin kaliti) server
tomonidan birinchi ishga tushishda **avtomatik yaratiladi**.

---

## 1. MongoDB Atlas — bepul bulutli baza yaratish

1. https://www.mongodb.com/cloud/atlas/register saytida bepul hisob oching
2. "Deploy a database" bo'limida **M0 (Free)** tarifini tanlang, provayder/region — istalganini qoldiring, "Create"
3. **Ma'muriy foydalanuvchi** yaratish so'raladi — username va parol o'ylab toping, saqlab qo'ying (masalan `vocabAdmin` / uzun tasodifiy parol)
4. **"Network Access"** bo'limida "Add IP Address" → "Allow Access from Anywhere" (0.0.0.0/0) — bu Render'dan ulanish uchun kerak
5. **"Database" → "Connect" → "Drivers"** bo'limiga o'ting, ko'rsatilgan manzilni nusxalang — u shunday ko'rinishda bo'ladi:
   ```
   mongodb+srv://vocabAdmin:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```
6. `<password>` qismini 3-qadamda o'ylab topgan haqiqiy parolingiz bilan almashtiring
7. Manzil oxiriga baza nomini qo'shing: `.net/` dan keyin `vocab` yozing:
   ```
   mongodb+srv://vocabAdmin:parolingiz@cluster0.xxxxx.mongodb.net/vocab?retryWrites=true&w=majority
   ```

Bu to'liq manzil — sizga hozircha shu kifoya, uni birozdan keyin Render'ga joylashtirasiz.

---

## 2. Anthropic API kalitini olish

1. https://console.anthropic.com saytiga kiring
2. **API Keys** → **Create Key** → nom bering → nusxalab oling (`sk-ant-...`)
3. **Billing** bo'limida balansga ozgina pul (masalan $5) qo'shing — bu AI so'rovlari uchun kerak

---

## 3. Render.com'ga bepul deploy qilish

### 3.1 — Kodni GitHub'ga yuklash

1. https://github.com da bepul hisob oching
2. https://git-scm.com/downloads dan Git dasturini o'rnating
3. Yangi bo'sh repository yarating (masalan `sozlar-kartoteka`) — hech qanday faylni belgilamang
4. Kompyuterda, ushbu papka ichida (Command Prompt/Terminal orqali):
   ```
   git init
   git add .
   git commit -m "birinchi versiya"
   git branch -M main
   git remote add origin https://github.com/FOYDALANUVCHI_NOMI/sozlar-kartoteka.git
   git push -u origin main
   ```

> ⚠️ `.env` fayli `.gitignore` orqali avtomatik chiqarib tashlanadi — u hech qachon GitHub'ga yuklanmaydi. Xotirjam bo'ling.

### 3.2 — Render'da web service yaratish

1. https://render.com — GitHub orqali ro'yxatdan o'ting
2. **New +** → **Web Service** → repository'ingizni tanlang
3. Sozlamalar:
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. **Environment Variables** bo'limida quyi 2 tasini **joylashtiring** (yozish emas — nusxalab yopishtirish):

   | Kalit | Qiymat |
   |---|---|
   | `MONGODB_URI` | 1-bo'limda tayyorlagan to'liq manzil |
   | `ANTHROPIC_API_KEY` | 2-bo'limda olgan kalit |
   | `AI_MODEL` | `claude-sonnet-5` |

   `JWT_SECRET` va `ADMIN_KEY`ni **qo'shishingiz shart emas** — server birinchi marta ishga tushganda o'zi yaratib, MongoDB'da saqlab qo'yadi.

5. **Create Web Service** — 3-5 daqiqadan so'ng sayt tayyor, havola yuqorida ko'rinadi (masalan `https://sozlar-kartoteka.onrender.com`)

---

## 4. Admin panelga kirish (ixtiyoriy)

`/admin.html` sahifasi statistikani ko'rsatadi (necha foydalanuvchi, necha so'z va h.k.). Unga kirish uchun kalit kerak — bu kalitni **siz o'ylab topmaysiz**, server birinchi marta ishga tushganda o'zi yaratadi va **Render'ning "Logs" bo'limida** ko'rsatadi:

```
ℹ Admin panel key (save this if you'll use /admin.html): a1b2c3d4...
```

Render dashboardida **"Logs"** bo'limini ochib, shu qatorni toping, kalitni nusxalab oling — `/admin.html` sahifasi ochilganda shu kalitni so'raydi.

---

## 5. Loyiha tuzilmasi

```
vocab-platform/
├── server.js              # Express server, MongoDB ulanishini kutadi
├── db.js                  # MongoDB ulanishi + JWT/admin kalit avtogeneratsiyasi
├── models/
│   ├── User.js             # Foydalanuvchi sxemasi (username + parol)
│   ├── Day.js               # Kun/so'zlar sxemasi
│   └── Config.js             # Avtomatik yaratilgan kalitlar
├── middleware/auth.js       # JWT tekshiruvi
├── routes/
│   ├── auth.js               # Ro'yxatdan o'tish, kirish
│   ├── days.js                 # Kunlar/so'zlar CRUD + AI
│   └── admin.js                 # Statistika
├── lib/
│   └── ai.js                     # Claude API — mashq generatsiyasi
└── public/                          # Frontend
```

---

## 6. Xavfsizlik

- `.env` faylini hech qachon GitHub'ga yuklamang (`.gitignore`da allaqachon istisno qilingan)
- MongoDB parolingizni, Anthropic kalitingizni hech kim bilan baham ko'rmang
- Agar biror maxfiy kalit tasodifan oshkor bo'lib qolsa (masalan skrinshotda yoki chatda), uni darhol shu xizmatning saytida bekor qilib (revoke), yangisini yarating
