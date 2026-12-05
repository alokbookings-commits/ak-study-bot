
export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // Check Worker and secret without revealing the token
    if (url.pathname === "/health") {
      return Response.json({
        worker: "running",
        tokenConfigured: Boolean(env.TELEGRAM_BOT_TOKEN),
      });
    }

    if (url.pathname !== "/webhook" || request.method !== "POST") {
      return new Response("Not Found", { status: 404 });
    }

    try {
      if (!env.TELEGRAM_BOT_TOKEN) {
        throw new Error("TELEGRAM_BOT_TOKEN secret is missing");
      }

      const update = await request.json();
      const message = update.message;

      if (!message?.text) {
        return new Response("OK");
      }

      const text = message.text.trim();
      let reply = "AK Study Bot is ready!";

      if (text === "/start") {
        reply =
          "📚 Welcome to AK Study Bot!\n\n" +
          "📘 /class11 - Class 11\n" +
          "📗 /class12 - Class 12\n" +
          "🎓 /ca - CA Foundation\n" +
          "❓ /help - Help";
      } else if (text === "/help") {
        reply = "Available commands:\n/class11\n/class12\n/ca";
      } else if (text === "/class11") {
        reply = "📘 Class 11 Management";
      } else if (text === "/class12") {
        reply = "📗 Class 12 Management";
      } else if (text === "/ca") {
        reply = "🎓 CA Foundation Management";
      }

      const response = await fetch(
        `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: message.chat.id,
            text: reply,
          }),
        }
      );

      if (!response.ok) {
        return new Response("Telegram API rejected the message", {
          status: 502,
        });
      }

      return new Response("OK");
    } catch (error) {
      console.error("Webhook error:", error.message);
      return new Response("Webhook processing failed", {
        status: 500,
      });
    }
  },
};
