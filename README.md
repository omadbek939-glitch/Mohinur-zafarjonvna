# Mohinur English — 3D admin site

Yangi 3D dizayn, Telegram va Instagram’ning SVG ikonkalari, kurslar oynasi, admin panel va profil rasmi yuklash imkoniyati bor.

## Admin orqali tahrirlash

- Brend nomi, sarlavha, taglavha va pastki yozuv
- Havolalarni qo‘shish, o‘chirish, tahrirlash va yashirish
- Havola nomi, izohi, manzili, ikonka va rangi
- Kurslar, izohlar, narxlar va ro‘yxatdan o‘tish manzili
- Profil rasmi (JPG, PNG, WebP; 2.5 MB gacha)
- Asosiy dizayn ranglari

## Vercel sozlamasi

Bu sayt statik sahifa va Vercel server funksiyalaridan iborat. Matnlar va profil rasmi hamma tashrif buyuruvchiga ko‘rinishi uchun Vercel Blob kerak.

1. Ushbu papkaning ichidagi fayllarni Vercel loyihasining root papkasiga qo‘shing.
2. Vercel’dagi loyiha → **Storage** → **Create Storage** → **Blob** orqali `Public` ombor yarating. Loyihaga ulang va `BLOB_READ_WRITE_TOKEN` env var qo‘shilishini belgilang.
3. **Settings → Environment Variables** bo‘limida Production uchun quyidagilarni kiriting:
   - `ADMIN_USERNAME` = `Mohinur`
   - `ADMIN_PASSWORD` = sayt egasi tanlagan admin paroli
   - `SESSION_SECRET` = tasodifiy, uzun maxfiy qiymat
4. Production deploy tayyor bo‘lgach, sahifaning past o‘ngidagi sozlama tugmasini bosing va admin sifatida kiring.

Vercel Node.js 22 yoki yangiroq versiyada ishlaydi (`package.json` shu talabni belgilaydi). Parol brauzerga yuborilmaydi; u faqat Vercel environment variable’da turadi. Blob’dagi sayt sozlamasi va yuklangan profil rasmi ommaviy ko‘rish uchun saqlanadi, yozish esa admin sessiyasi bilan himoyalangan.

## Hozirgi holat

Vercel’dagi `mohinur-zafarjonvna` loyihasi `omadbek939-glitch/Mohinur-zafarjonvna` GitHub repozitoriysiga ulangan. Kod repozitoriyga commit qilingandan keyin Vercel main branch’dan production deploy qiladi. Blob store yaratilmagan bo‘lsa, admin saqlash va rasm yuklash funksiyasi ishlamaydi.
