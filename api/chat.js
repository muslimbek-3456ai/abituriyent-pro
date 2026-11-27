const ALLOWED_ORIGIN = process.env.ALLOWED_ORIGIN;

function send(res, status, body) {
  res.status(status).setHeader('Content-Type', 'application/json; charset=utf-8');
  return res.json(body);
}

module.exports = async function handler(req, res) {
  const origin = req.headers.origin;
  if (ALLOWED_ORIGIN && origin && origin !== ALLOWED_ORIGIN) {
    return send(res, 403, { error: 'Bu domen uchun ruxsat yo‘q.' });
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return send(res, 405, { error: 'Faqat POST so‘rovi qabul qilinadi.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});

    // Saytdagi xatolik haqida xabar yuborish funksiyasi.
    if (body.type === 'report') {
      // Xabarlar hozircha server logiga yoziladi; email/DB integratsiyasi keyin qo‘shiladi.
      console.log('DOMLA_REPORT', JSON.stringify(body.report || {}));
      return send(res, 200, { ok: true, message: 'Xabar qabul qilindi.' });
    }

    const message = typeof body.message === 'string' ? body.message.trim() : '';
    if (!message) return send(res, 400, { error: 'Savol matni bo‘sh.' });
    if (message.length > 4000) return send(res, 413, { error: 'Savol 4000 belgidan oshmasligi kerak.' });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return send(res, 500, { error: 'Serverda GEMINI_API_KEY sozlanmagan.' });

    const history = Array.isArray(body.history) ? body.history.slice(-8) : [];
    const contents = [];
    for (const item of history) {
      if (!item || !['user', 'model'].includes(item.role) || typeof item.text !== 'string') continue;
      contents.push({ role: item.role, parts: [{ text: item.text.slice(0, 4000) }] });
    }
    contents.push({ role: 'user', parts: [{ text: message }] });

    const systemInstruction = `Siz Domla AI — AbituriyentPro ta’lim platformasining yordamchi ustozisiz.
O‘zbek tilida, lotin yozuvida, sodda va tushunarli javob bering. Asosan matematika, fizika, informatika, kimyo va biologiya fanlariga yordam bering, lekin boshqa savollarga ham odob bilan javob qaytaring.
Murakkab mavzuni bosqichma-bosqich tushuntiring, kerak bo‘lsa formuladagi belgilarni izohlang va bitta sodda misol keltiring. Hisoblashda yechim yo‘lini ko‘rsating. Ma’lumotga ishonchingiz komil bo‘lmasa, buni ochiq ayting; fakt yoki manba to‘qimang. Tibbiy yoki xavfli mavzularda xavfsiz, umumiy ma’lumot bilan cheklaning. Foydalanuvchi test savoli yoki natijasini yuborsa, to‘g‘ri javobni asoslang, xato fikrlash sababini ayting va takrorlash uchun mavzularni tavsiya qiling. Javobni ortiqcha cho‘zmang.`;

    const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    const aiResponse = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemInstruction }] },
        contents,
        generationConfig: { temperature: 0.6, maxOutputTokens: 3000 }
      })
    });
    const result = await aiResponse.json().catch(() => ({}));
    if (!aiResponse.ok) {
      console.error('Gemini API error:', aiResponse.status, result);
      return send(res, 502, { error: result?.error?.message || `Gemini xatosi (${aiResponse.status}).` });
    }
    const reply = (result.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join('').trim();
    if (!reply) return send(res, 502, { error: 'AI bo‘sh javob qaytardi. Qayta urinib ko‘ring.' });
    return send(res, 200, { reply });
  } catch (error) {
    console.error('Domla API error:', error);
    return send(res, 500, { error: 'Serverda ichki xatolik yuz berdi.' });
  }
};
