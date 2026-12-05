
const TELEGRAM_API = "https://api.telegram.org";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/") {
      return new Response("AK Study Bot is running!");
    }

    if (url.pathname !== "/webhook" || request.method !== "POST") {
      return new Response("Not Found", { status: 404 });
    }

    if (!env.TELEGRAM_BOT_TOKEN) {
      return new Response("Bot token is not configured", {
        status: 500,
      });
    }

    const update = await request.json();
    const message = update.message;

    if (!message?.text) {
      return new Response("OK");
    }

    const chatId = message.chat.id;
    const text = message.text.trim();

    let reply = "AK Study Bot में आपका स्वागत है!";

    if (text === "/start") {
      reply =
        "📚 Welcome to AK Study Bot!\n\n" +
        "अपनी पढ़ाई का विभाग चुनें:\n\n" +
        "📘 /class11 - Class 11\n" +
        "📗 /class12 - Class 12\n" +
        "🎓 /ca - CA Foundation\n\n" +
        "मदद के लिए /help लिखें।";
    } else if (text === "/help") {
      reply =
        "📚 AK Study Bot Help\n\n" +
        "/class11 - Class 11 Management\n" +
        "/class12 - Class 12 Management\n" +
        "/ca - CA Foundation Management";
    } else if (text === "/class11") {
      reply = "📘 Class 11 Management\n\nअगली सुविधाएँ जल्द जुड़ेंगी।";
    } else if (text === "/class12") {
      reply = "📗 Class 12 Management\n\nअगली सुविधाएँ जल्द जुड़ेंगी।";
    } else if (text === "/ca") {
      reply = "🎓 CA Foundation Management\n\nअगली सुविधाएँ जल्द जुड़ेंगी।";
    }

    const response = await fetch(
      `${TELEGRAM_API}/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: chatId,
          text: reply,
        }),
      }
    );

    if (!response.ok) {
      return new Response("Telegram API error", { status: 502 });
    }

    return new Response("OK");
  },
};
