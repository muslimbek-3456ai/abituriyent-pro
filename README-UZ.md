# AbituriyentPro — Domla AI backend

Bu paket siz yuborgan HTML sahifani saqlagan holda Domla AI uchun Vercel serverless backend qo‘shadi.

## 1. Gemini API kalitini oling
1. Google AI Studio sahifasiga kiring: https://aistudio.google.com/app/apikey
2. API key yarating.
3. Kalitni HTML faylga yozmang va hech kimga yubormang.

## 2. Vercel'ga joylash
1. Ushbu papkani GitHub repository'ga yuklang.
2. Vercel'da **Add New → Project** orqali repository'ni import qiling.
3. Project Settings → Environment Variables bo‘limida quyidagini qo‘shing:
   - Name: `GEMINI_API_KEY`
   - Value: Google AI Studio'dan olingan kalit
4. Ixtiyoriy:
   - `GEMINI_MODEL` = `gemini-2.5-flash`
   - `ALLOWED_ORIGIN` = `https://saytingiz-domeni.uz` (faqat bitta domen ishlatsangiz)
5. Deploy qiling.

## 3. Saytni tekshirish
Deploy tugagach, saytingiz domenida `/api/chat` manzili ishlaydi. HTML ichidagi Domla AI endpoint allaqachon `/api/chat` qilib almashtirilgan. Shu papkadagi `index.html` ni deploy qilingan loyihaning asosiy HTML fayli sifatida ishlating.

## Eslatma
- Gemini kaliti faqat Vercel Environment Variables ichida saqlanadi.
- Environment Variable qo‘shilgach, qayta deploy qiling.
- `/api/chat` POST so‘rovini qabul qiladi.
- Xatolik haqida yuborilgan reportlar hozircha Vercel function loglariga yoziladi; doimiy saqlash yoki emailga yuborish sozlanmagan.
- Gemini API foydalanishi Google hisobingizdagi amaldagi limit va tariflarga bog‘liq.
