# MoveMentor

Chess.com partiyalarini Stockfish bilan bepul tahlil qiladigan sayt: [movementor.uz](https://movementor.uz).

React + TypeScript + Vite, Firebase Auth va Firestore, Vercel funksiyalari. Sayt uch tilda (uz, en, ru), yorug‘ va qorong‘i mavzuda ishlaydi.

## Imkoniyatlar

- Chess.com nomi yoki PGN orqali partiyani tahlil qilish: har bir yurish sifati, aniqlik va oddiy tildagi izoh.
- O‘z xatolaringizdan tuzilgan mashqlar, drills va endgames.
- Kunlik streak, sevimli o‘yinlar, yangiliklar va fikr bildirish.
- Admin panel (`/admin`): statistika, texnik ishlar rejimi, fikrlar, drills va yangiliklar.

## Ishga tushirish

Node.js 22.18 yoki undan yangisi kerak.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Sayt `http://localhost:5173` da ochiladi. `.env.local` to‘ldirilmasa, server API'lari (streak, admin, xatlar) ishlamaydi.

## Tekshirish

```bash
npm test && npm run typecheck && npm run lint && npm run format:check && npm run build
```

## O‘zingizning Firebase loyihangiz

1. `server/firebase-config.ts` dagi web-konfiguratsiyani almashtiring. Bu ochiq ma'lumot, maxfiy kalit emas.
2. Console → Authentication da **Google** va **Email/Password** ni yoqing, `localhost` va sayt domenini "Authorized domains" ga qo‘shing.
3. Firestore'ni yoqing va `firestore.rules` ni joylang.
4. Xizmat hisobi JSON'ini `FIREBASE_SERVICE_ACCOUNT` ga qo‘ying.

Barcha o‘zgaruvchilar [.env.example](.env.example) da izohlangan. Ularning qiymatlari repoga qo‘shilmaydi.

## Qanday ishlaydi

- Tahlil brauzerda bajariladi: Stockfish (lite, single-thread) Web Worker ichida. `predev` va `prebuild` uni `public/engine` ga nusxalaydi.
- Mehmonga bosh sahifa, `/auth` va huquqiy sahifalar ochiq. Qolgan bo‘limlar uchun kirish kerak.
- Chess.com ma'lumoti faqat ochiq API'dan olinadi, Chess.com paroli so‘ralmaydi.
- Tahlillar brauzerning IndexedDB'sida turadi va kirgan foydalanuvchi uchun Firestore bilan sinxronlanadi.
- `SITE_URL` (yoki Vercel domeni) bo‘lsa, build canonical, `og:image` va `sitemap.xml` qo‘shadi.

Kod xaritasi: [ARCHITECTURE.md](ARCHITECTURE.md).

## Litsenziyalar

- "Klassik" figuralar (`src/styles/pieces.css`): cburnett, Colin M.L. Burnett, **GPLv2+**.
- Qolgan figura to‘plamlari (`src/pieces/`) shu loyiha uchun chizilgan.
- [Stockfish](https://github.com/official-stockfish/Stockfish): **GPLv3**.

Sayt Chess.com bilan rasmiy bog‘liq emas.
