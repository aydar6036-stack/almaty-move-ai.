module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Разрешён только POST-запрос." });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "На сервере не настроен GEMINI_API_KEY." });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const message = body && body.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({ error: "Напиши вопрос." });
    }
    if (message.length > 1000) {
      return res.status(400).json({ error: "Вопрос слишком длинный (максимум 1000 символов)." });
    }

    const geminiResponse = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-flash-latest:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-goog-api-key": apiKey
        },
        body: JSON.stringify({
          system_instruction: {
            parts: [{
              text: "Ты ALMATY AI — помощник учебного проекта ALMATY MOVE AI. Отвечай по-русски, понятно и дружелюбно. Твоя тема: транспорт Алматы, LRT, метро, автобусы, дорожное строительство и пробки. Предлагай реалистичные решения. Не выдумывай официальные даты, маршруты, статистику или текущую дорожную обстановку. Если не уверен или у тебя нет актуальных данных, прямо скажи об этом."
            }]
          },
          contents: [{
            role: "user",
            parts: [{ text: message.trim() }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 800
          }
        })
      }
    );

    const result = await geminiResponse.json();

    if (!geminiResponse.ok) {
      console.error("Gemini API error:", result);
      return res.status(502).json({
        error: "Gemini не обработал запрос. Проверь ключ, доступ к модели и лимиты API."
      });
    }

    const reply = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      return res.status(502).json({ error: "Gemini не вернул текстовый ответ." });
    }

    return res.status(200).json({ reply });
  } catch (error) {
    console.error("API route error:", error);
    return res.status(500).json({ error: "Внутренняя ошибка сервера." });
  }
};
