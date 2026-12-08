# RAINORA — soyabonlar internet-do‘koni

HTML5 + CSS3 + Vanilla JS. Buyurtmalar Vercel Serverless Function (`/api/order.js`) orqali Telegram botga yuboriladi. Bot tokeni faqat serverda turadi.

## Tuzilma
```
index.html, style.css, script.js   — sayt
assets/products.js                 — 39 ta mahsulot katalogi (frontend + server narx tekshiruvi)
assets/i18n.js                     — UZ / EN / RU tarjimalar
images/u1.jpg … u39.jpg            — siz yuborgan 39 ta rasm (photo_N → uN)
api/order.js                       — Vercel backend
lib/order-core.js                  — tekshiruv + Telegram xabari (umumiy)
netlify/functions/order.js, netlify.toml — ixtiyoriy Netlify varianti
vercel.json, .env.example, .gitignore
```

## Ishga tushirish (qadam-baqadam)
1. **Yuklab olish:** ZIP’ni oching. Lokal ko‘rish uchun: `npx vercel dev` (backend bilan) yoki `python3 -m http.server` (faqat sayt).
2. **GitHub repository:** github.com → *New repository* → nom: `rainora` → *Create*.
3. **GitHub’ga joylash:**
   ```
   cd RAINORA
   git init && git add . && git commit -m "RAINORA"
   git branch -M main
   git remote add origin https://github.com/LOGIN/rainora.git
   git push -u origin main
   ```
   (yoki repository sahifasida *uploading an existing file* orqali fayllarni sudrab tashlang).
4. **Vercel:** vercel.com → *Continue with GitHub*.
5. **Ulash:** *Add New → Project* → `rainora` repository → *Import*.
6. **Deploy:** Framework Preset — *Other*, Build Command bo‘sh → *Deploy*.
7. **Bot yaratish:** Telegram’da @BotFather → `/newbot` → nom va `..._bot` bilan tugaydigan username.
8. **Token:** BotFather `123456789:AA...` ko‘rinishidagi tokenni beradi. Uni hech kimga bermang va kodga yozmang.
9. **Chat ID:** botingizga `/start` yozing, so‘ng brauzerda `https://api.telegram.org/bot<TOKEN>/getUpdates` ni oching — `"chat":{"id":...}` raqami sizning Chat ID. Guruh uchun botni guruhga qo‘shing, guruhda xabar yozing; guruh ID `-100...` bilan boshlanadi.
10. **Environment Variables:** Vercel → Project → *Settings* → *Environment Variables*:
    - `TELEGRAM_BOT_TOKEN` = bot tokeni
    - `TELEGRAM_CHAT_ID` = chat ID
    Production, Preview, Development belgilangan holda *Save*.
11. **Qayta deploy:** *Deployments* → oxirgi deploy → ⋯ → *Redeploy* (o‘zgaruvchilar faqat yangi deploydan keyin ishlaydi).
12. **Test:** saytda soyabonni savatchaga qo‘shing → *Buyurtmani rasmiylashtirish* → ma’lumotlarni kiriting → yuboring. Botga “🛍 YANGI BUYURTMA — RAINORA” xabari kelishi kerak.

## Xavfsizlik
- Token faqat `process.env` orqali o‘qiladi; `.env` `.gitignore`da. `.env.example`da haqiqiy qiymat yo‘q.
- Server ism, telefon (`+998…`), manzil, mahsulot ID va miqdorini tekshiradi, **narxni o‘zi qayta hisoblaydi** (brauzerdan kelgan narxga ishonilmaydi), HTML belgilarni ekranlaydi.
- Takroriy buyurtmalar: tugma yuborish vaqtida bloklanadi, har bir buyurtmaga noyob `orderId` beriladi, server bir xil ID’ni 10 daqiqa rad etadi.
- Token kiritilmagan bo‘lsa, sayt ishlayveradi, buyurtmada esa tushunarli xato chiqadi. Muvaffaqiyat oynasi faqat Telegram “ok” javobidan keyin ko‘rinadi.

## Ro‘yxatdan o‘tish — demo rejim
Hisoblar faqat brauzer localStorage’ida (parol SHA-256 xeshi bilan) saqlanadi va bu saytda ochiq yozib qo‘yilgan. Bu haqiqiy autentifikatsiya emas. Haqiqiy tizim uchun Supabase Auth (`supabase.auth.signUp / signInWithPassword`) yoki Firebase Auth ulang va `script.js`dagi `authForm` ichidagi localStorage qismini almashtiring.

## Netlify (ixtiyoriy)
Netlify → *Add new site → Import from Git* → repository. Publish directory: `.`. `netlify.toml` `/api/order` ni funksiyaga yo‘naltiradi. *Site configuration → Environment variables* ga o‘sha ikki o‘zgaruvchini qo‘shing va *Trigger deploy* qiling.

## Mahsulot qo‘shish/o‘zgartirish
`assets/products.js` dagi qatorni tahrirlang: `id|nom|bo‘lim|tur|rang|narx|ombor|chegirma%|n/b|o‘lcham`. Rasm: `images/u<id>.jpg`.
