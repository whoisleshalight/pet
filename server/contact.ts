import { budgetOptions, parseContactSubmission, timeframeOptions } from "../src/features/contact/contactForm.ts";

export interface TelegramEnvironment {
  TELEGRAM_BOT_TOKEN?: string;
  TELEGRAM_CHAT_ID?: string;
}

export const maximumContactBodyBytes = 16 * 1024;

function jsonResponse(body: object, status = 200): Response {
  return Response.json(body, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}

async function readRequestBody(request: Request): Promise<string | null> {
  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let body = "";
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();

      if (done) {
        return body + decoder.decode();
      }

      totalBytes += value.byteLength;

      if (totalBytes > maximumContactBodyBytes) {
        await reader.cancel();
        return null;
      }

      body += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

export async function handleContactRequest(
  request: Request,
  environment: TelegramEnvironment,
  telegramFetch: typeof fetch = fetch,
): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { Allow: "POST", "Cache-Control": "no-store" } });
  }

  const origin = request.headers.get("Origin");

  if (origin && origin !== new URL(request.url).origin) {
    return jsonResponse({ error: "This origin is not allowed." }, 403);
  }

  const contentType = request.headers.get("Content-Type")?.split(";")[0].trim().toLowerCase();

  if (contentType !== "application/json") {
    return jsonResponse({ error: "Expected a JSON request." }, 415);
  }

  let payload: unknown;

  try {
    const body = await readRequestBody(request);

    if (body === null) {
      return jsonResponse({ error: "The request is too large." }, 413);
    }

    payload = JSON.parse(body);
  } catch {
    return jsonResponse({ error: "Invalid JSON request." }, 400);
  }

  const submission = parseContactSubmission(payload);

  if (!submission) {
    return jsonResponse({ error: "Please check the form fields." }, 400);
  }

  const botToken = environment.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = environment.TELEGRAM_CHAT_ID?.trim();

  if (!botToken || !chatId) {
    console.error("Contact delivery is missing Telegram server configuration.");
    return jsonResponse({ error: "Contact delivery is temporarily unavailable." }, 503);
  }

  const budgetLabel = budgetOptions.find((option) => option.value === submission.budget)?.label;
  const timeframeLabel = timeframeOptions.find((option) => option.value === submission.timeframe)?.label;
  const message = [
    "New website enquiry",
    "",
    `Name: ${submission.name}`,
    `Company: ${submission.company || "Not provided"}`,
    `Email: ${submission.email}`,
    `Budget: ${budgetLabel}`,
    `Timeframe: ${timeframeLabel}`,
    "",
    "Message:",
    submission.message,
  ].join("\n");

  try {
    const response = await telegramFetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: chatId,
        text: message,
        link_preview_options: { is_disabled: true },
      }),
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      console.error("Telegram rejected contact delivery. HTTP status:", response.status);
      return jsonResponse({ error: "Unable to deliver your message. Please try again later." }, 502);
    }

    const result: unknown = await response.json();

    if (typeof result !== "object" || result === null || !("ok" in result) || result.ok !== true) {
      console.error("Telegram did not confirm contact delivery.");
      return jsonResponse({ error: "Unable to deliver your message. Please try again later." }, 502);
    }

    return jsonResponse({ success: true });
  } catch {
    // Fetch errors can contain the bot token in the URL, so do not log the error object.
    console.error("Telegram contact delivery failed or timed out.");
    return jsonResponse({ error: "Unable to deliver your message. Please try again later." }, 502);
  }
}
