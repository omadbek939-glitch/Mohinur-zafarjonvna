MOHINUR ENGLISH — 3D ADMIN SAYT

Yangi 3D dizayn, Telegram va Instagram SVG ikonkalari, kurslar oynasi,
admin panel va profil rasmi yuklash funksiyasi qo‘shilgan.

ADMIN NIMALARNI O‘ZGARTIRADI
- Brend, sarlavha, taglavha va pastki yozuv
- Havolalar: qo‘shish, o‘chirish, tahrirlash, ikonka, rang va manzil
- Kurslar, tavsiflar, narxlar va ro‘yxatdan o‘tish manzili
- Profil rasmi (JPG, PNG yoki WebP, 2.5 MB gacha)
- Saytning asosiy ranglari

VERCEL’GA JOYLASH
1. Shu papkadagi fayllarni Vercel loyihasining root papkasiga qo‘shing.
2. Project → Storage → Create Storage → Blob orqali Public Blob yarating.
   Loyihaga ulang va BLOB_READ_WRITE_TOKEN env variable qo‘shing.
3. Project → Settings → Environment Variables bo‘limida Production uchun:
   ADMIN_USERNAME = Mohinur
   ADMIN_PASSWORD = admin paroli
   SESSION_SECRET = uzun tasodifiy maxfiy qiymat
4. GitHub main branch’ga commit qiling; Vercel production deploy qiladi.

Vercel Node.js 22 yoki yangiroq versiyasini ishlatadi. Parol manba kodida
emas, Vercel environment variable’da saqlanadi. Blob’da sayt matnlari va
rasm ommaviy o‘qiladi, admin bo‘lmagan foydalanuvchi esa o‘zgartira olmaydi.

Vercel loyiha: mohinur-zafarjonvna
GitHub repo: omadbek939-glitch/Mohinur-zafarjonvna
