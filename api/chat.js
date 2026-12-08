module.exports = async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");

  if (req.method !== "POST") {
    return res.status(405).json({
      error: "Разрешён только POST-запрос."
    });
  }

  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return res.status(500).json({
      error: "Не найден GEMINI_API_KEY в настройках Vercel."
    });
  }

  try {
    const body =
      typeof req.body === "string"
        ? JSON.parse(req.body)
        : req.body;

    const message = body?.message;

    if (typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Напиши вопрос."
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        error: "Максимальная длина вопроса — 1000 символов."
      });
    }

    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent";

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-goog-api-key": apiKey
      },
      signal: AbortSignal.timeout(25000),
      body: JSON.stringify({
        system_instruction: {
          parts: [{
            text: `Ты ALMATY AI — помощник учебного проекта
ALMATY MOVE AI.

Отвечай по-русски, понятно и дружелюбно.

Твои темы:
- Транспорт Алматы
- LRT
- Метро
- Автобусы
- Дорожное строительство
- Пробки
- Умный город

Предлагай реалистичные решения.
Не выдумывай официальные даты, маршруты,
статистику и текущую дорожную обстановку.
Если не уверен, прямо скажи об этом.

Если пользователь просит код, возвращай его в стандартных Markdown-блоках с тройными обратными кавычками и указывай язык (например, ```html или ```javascript). Не помещай код в кавычки или обычный абзац. Не изменяй и не сокращай код, если пользователь просит точный вариант. Сохраняй структуру, переносы строк и комментарии. Если даёшь несколько файлов, каждый файл оформляй отдельным блоком кода с названием файла перед ним.
Не утверждай, что маршрут, расписание или остановки официальны, если этого нет в предоставленных проверенных данных.
          `
          }]
        },
        contents: [{
          role: "user",
          parts: [{
            text: message.trim()
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 800
        }
      })
    });

    const responseText = await response.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch {
      console.error(
        "Gemini returned non-JSON response:",
        response.status
      );

      return res.status(502).json({
        error: "Google вернул ответ в неизвестном формате.",
        googleStatus: response.status
      });
    }

    if (!response.ok) {
      const googleError =
        result?.error?.message ||
        "Google не сообщил подробности.";

      console.error("Gemini API error:", {
        status: response.status,
        message: googleError
      });

      return res.status(502).json({
        error: "Ошибка Gemini: " + googleError,
        googleStatus: response.status
      });
    }

    const reply = result.candidates?.[0]?.content?.parts
      ?.map(part => part.text || "")
      .join("")
      .trim();

    if (!reply) {
      console.error(
        "Gemini returned no text:",
        JSON.stringify(result).slice(0, 1500)
      );

      return res.status(502).json({
        error: "Gemini ответил, но не вернул текст."
      });
    }

    return res.status(200).json({
      reply
    });

  } catch (error) {
    console.error("API route error:", error);

    if (error.name === "TimeoutError") {
      return res.status(504).json({
        error: "Gemini слишком долго отвечает. Попробуй ещё раз."
      });
    }

    return res.status(500).json({
      error: "Ошибка сервера: " + error.message
    });
  }
};