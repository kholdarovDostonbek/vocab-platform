const ANTHROPIC_API_URL = 'https://api.anthropic.com/v1/messages';

function getModel() {
  return process.env.AI_MODEL || 'claude-sonnet-5';
}

function getApiKey() {
  return process.env.ANTHROPIC_API_KEY;
}

/**
 * Anthropic Messages API'ga so'rov yuboradi va matn javobini qaytaradi.
 */
async function callClaude(systemPrompt, userPrompt, maxTokens = 4000) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error('ANTHROPIC_API_KEY sozlanmagan. .env faylga API kalitingizni qo\'shing.');
  }

  const response = await fetch(ANTHROPIC_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: getModel(),
      max_tokens: maxTokens,
      system: systemPrompt,
      messages: [{ role: 'user', content: userPrompt }]
    })
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Claude API xatosi (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const textBlock = (data.content || []).find(b => b.type === 'text');
  if (!textBlock) throw new Error('Claude javobida matn topilmadi');
  return textBlock.text;
}

function extractJson(text) {
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```json\s*/i, '').replace(/^```\s*/, '').replace(/```\s*$/, '');
  const start = cleaned.indexOf('[') !== -1 && (cleaned.indexOf('[') < cleaned.indexOf('{') || cleaned.indexOf('{') === -1)
    ? cleaned.indexOf('[')
    : cleaned.indexOf('{');
  const end = Math.max(cleaned.lastIndexOf(']'), cleaned.lastIndexOf('}'));
  if (start === -1 || end === -1) throw new Error('AI javobidan JSON topilmadi');
  return JSON.parse(cleaned.slice(start, end + 1));
}

/**
 * Berilgan inglizcha so'zlar ro'yxati uchun to'liq mashq ma'lumotlarini generatsiya qiladi:
 * IPA, so'z turkumi, o'zbekcha ma'no, inglizcha ta'rif, 2 ta IELTS misol, gap-fill jumla.
 */
async function generateWordExercises(words) {
  const systemPrompt = `Sen IELTS o'qituvchisisan va lug'at kartochkalari (flashcard) tayyorlaysan.
Foydalanuvchi berayotgan har bir inglizcha so'z/ibora uchun quyidagi maydonlarni to'ldirasan.
Javobni FAQAT JSON massiv shaklida qaytar, boshqa hech qanday matn, izoh yoki markdown belgisi bo'lmasin.

Har bir element quyidagi formatda bo'lishi shart:
{
  "en": "so'z (foydalanuvchi bergani bilan bir xil, katta-kichik harfda o'zgartirmasdan)",
  "ipa": "/talaffuz.../",
  "pos": "so'z turkumi (n, v, adj, adv, phrase va h.k.)",
  "uz": "o'zbekcha tarjimasi",
  "def": "inglizcha, oddiy va tushunarli ta'rif (bitta gap)",
  "ielts1": { "tag": "Writing Task 2 yoki Speaking Part 2/3 yoki Writing Task 1", "text": "shu so'z ishlatilgan IELTS uslubidagi to'liq gap" },
  "ielts2": { "tag": "boshqa tag", "text": "yana bitta boshqacha IELTS uslubidagi gap" },
  "gapfill": { "sentence": "so'z o'rniga ____ qo'yilgan gap (boshqa mazmundagi, yangi gap)", "answer": "aynan shu so'zning o'zi" }
}

Muhim qoidalar:
- Ta'rif va gaplar akademik, IELTS 7.0+ darajasidagi ingliz tilida bo'lsin.
- "gapfill.sentence" ichida bo'sh joy aynan "____" (4 ta pastki chiziq) bilan belgilansin.
- "gapfill.answer" har doim "en" maydoni bilan bir xil bo'lishi kerak.
- Faqat JSON qaytar, hech qanday qo'shimcha matn yozma.`;

  const userPrompt = `Quyidagi so'zlar/iboralar uchun JSON massiv tayyorla:\n${words.map(w => `- ${w}`).join('\n')}`;

  const raw = await callClaude(systemPrompt, userPrompt, 4000);
  const parsed = extractJson(raw);
  if (!Array.isArray(parsed)) throw new Error('AI javobi massiv emas');
  return parsed;
}

/**
 * Foydalanuvchi yozgan inglizcha ta'rifni haqiqiy ta'rif bilan solishtirib, 0-2 ball qo'yadi.
 */
async function evaluateDescription(word, correctDef, userAnswer) {
  const systemPrompt = `Sen IELTS baholovchisisan. Foydalanuvchi bitta so'zni inglizcha ta'riflashga harakat qildi.
Uning javobini haqiqiy ma'noga solishtirib, 0, 1 yoki 2 ball qo'y:
- 2 ball: ma'no to'g'ri va aniq tushuntirilgan
- 1 ball: ma'no qisman to'g'ri yoki noaniq
- 0 ball: ma'no noto'g'ri yoki bog'liq emas

FAQAT quyidagi JSON formatda javob ber, boshqa hech narsa yozma:
{"score": 0-2 oralig'idagi son, "feedback": "in English, 1-2 short sentences of feedback"}`;

  const userPrompt = `So'z: "${word}"\nHaqiqiy ma'nosi: "${correctDef}"\nFoydalanuvchining ta'rifi: "${userAnswer}"`;

  const raw = await callClaude(systemPrompt, userPrompt, 300);
  const parsed = extractJson(raw);
  return {
    score: Math.max(0, Math.min(2, Math.round(parsed.score))),
    feedback: parsed.feedback || ''
  };
}

module.exports = { generateWordExercises, evaluateDescription };
