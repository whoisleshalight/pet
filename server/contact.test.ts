import assert from "node:assert/strict";
import test from "node:test";
import { contactFieldLimits } from "../src/features/contact/contactForm.ts";
import { handleContactRequest, maximumContactBodyBytes } from "./contact.ts";
import worker from "./index.ts";

const environment = {
  TELEGRAM_BOT_TOKEN: "test-token",
  TELEGRAM_CHAT_ID: "-1001234567890",
};

const validSubmission = {
  name: "Ada Lovelace",
  contact: "ada@example.com",
  message: "I would like a new portfolio.\nPlease contact me.",
};

function createRequest(payload: unknown = validSubmission): Request {
  return new Request("https://portfolio.example/api/contact", {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: "https://portfolio.example" },
    body: JSON.stringify(payload),
  });
}

test("sends all fields to the configured Telegram chat and confirms delivery", async () => {
  let deliveryCount = 0;
  const response = await handleContactRequest(createRequest(), environment, async (url, options) => {
    deliveryCount += 1;
    assert.equal(url, "https://api.telegram.org/bottest-token/sendMessage");
    assert.equal(options?.method, "POST");
    assert.ok(options?.signal);
    assert.equal(typeof options?.body, "string");
    const payload = JSON.parse(String(options?.body));
    assert.equal(payload.chat_id, environment.TELEGRAM_CHAT_ID);
    assert.match(payload.text, /Name: Ada Lovelace/);
    assert.doesNotMatch(payload.text, /^(Company|Budget|Timeframe):/m);
    assert.match(payload.text, /Contact: ada@example.com/);
    assert.ok(payload.text.endsWith(validSubmission.message));
    assert.equal(payload.parse_mode, undefined);
    assert.deepEqual(payload.link_preview_options, { is_disabled: true });
    return Response.json({ ok: true });
  });

  assert.equal(deliveryCount, 1);
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  assert.deepEqual(await response.json(), { success: true });
});

test("accepts email, phone, Telegram and free-form contact details", async () => {
  const contactDetails = [
    "ada@example.com",
    "+38 (099) 197 31 52",
    "  @ada_lovelace  ",
    "https://t.me/ada_lovelace",
    "Telegram: @ada_lovelace or call +380991973152 in the evening",
  ];

  for (const contact of contactDetails) {
    const response = await handleContactRequest(createRequest({ ...validSubmission, contact }), environment, async (_url, options) => {
      const payload = JSON.parse(String(options?.body));
      assert.ok(payload.text.includes(`Contact: ${contact.trim()}`));
      return Response.json({ ok: true });
    });

    assert.equal(response.status, 200);
  }
});

test("keeps maximum-length messages within Telegram's limit", async () => {
  const response = await handleContactRequest(
    createRequest({
      ...validSubmission,
      name: "N".repeat(contactFieldLimits.name),
      contact: "C".repeat(contactFieldLimits.contact),
      message: "🙂".repeat(contactFieldLimits.message / 2),
    }),
    environment,
    async (_url, options) => {
      const payload = JSON.parse(String(options?.body));
      assert.ok(payload.text.length <= 4096);
      return Response.json({ ok: true });
    },
  );

  assert.equal(response.status, 200);
});

test("rejects invalid and oversized fields before contacting Telegram", async () => {
  const invalidPayloads = [
    null,
    [],
    {},
    { ...validSubmission, name: "   " },
    { ...validSubmission, name: "N".repeat(contactFieldLimits.name + 1) },
    { ...validSubmission, contact: "" },
    { ...validSubmission, contact: "  \n " },
    { ...validSubmission, contact: undefined },
    { ...validSubmission, contact: 123 },
    { ...validSubmission, contact: "C".repeat(contactFieldLimits.contact + 1) },
    { ...validSubmission, message: "\n " },
    { ...validSubmission, message: "M".repeat(contactFieldLimits.message + 1) },
  ];

  for (const payload of invalidPayloads) {
    const response = await handleContactRequest(createRequest(payload), environment, async () => {
      assert.fail("Invalid submissions must not contact Telegram.");
    });

    assert.equal(response.status, 400);
  }
});

test("rejects unsupported methods, cross-origin requests, non-JSON content and malformed JSON", async () => {
  const requests = [
    { request: new Request("https://portfolio.example/api/contact"), status: 405 },
    { request: createRequest(), status: 403 },
    { request: createRequest(), status: 415 },
    { request: createRequest(), status: 400 },
  ];
  requests[1].request.headers.set("Origin", "https://other.example");
  requests[2].request.headers.set("Content-Type", "text/plain");
  requests[3].request = new Request(requests[3].request, { body: "{" });

  for (const { request, status } of requests) {
    const response = await handleContactRequest(request, environment, async () => {
      assert.fail("Rejected requests must not contact Telegram.");
    });

    assert.equal(response.status, status);
    if (status === 405) {
      assert.equal(response.headers.get("Allow"), "POST");
    }
  }
});

test("limits actual request bytes even without a Content-Length header", async () => {
  const request = new Request(createRequest(), { body: " ".repeat(maximumContactBodyBytes + 1) });
  const response = await handleContactRequest(request, environment, async () => {
    assert.fail("Oversized requests must not contact Telegram.");
  });

  assert.equal(response.status, 413);
});

test("returns unavailable when either runtime secret is missing", async (context) => {
  context.mock.method(console, "error", () => {});

  for (const missingConfiguration of [{}, { TELEGRAM_BOT_TOKEN: "test-token" }, { TELEGRAM_CHAT_ID: "123" }]) {
    const response = await handleContactRequest(createRequest(), missingConfiguration, async () => {
      assert.fail("Missing secrets must not trigger a Telegram request.");
    });

    assert.equal(response.status, 503);
    assert.ok(!(await response.text()).includes(environment.TELEGRAM_BOT_TOKEN));
  }
});

test("does not confirm Telegram errors, invalid responses, network failures or timeouts", async (context) => {
  const errorLog = context.mock.method(console, "error", () => {});
  const failedDeliveries: (typeof fetch)[] = [
    async () => Response.json({ ok: false }, { status: 429 }),
    async () => Response.json({ ok: false }),
    async () => Response.json({ unexpected: true }),
    async () => new Response("not JSON"),
    async () => {
      throw new Error("Network failure with test-token in the URL");
    },
    async () => {
      throw new DOMException("Timed out", "TimeoutError");
    },
  ];

  for (const failedDelivery of failedDeliveries) {
    const response = await handleContactRequest(createRequest(), environment, failedDelivery);
    const result = await response.text();
    assert.equal(response.status, 502);
    assert.ok(!result.includes('"success":true'));
    assert.ok(!result.includes(environment.TELEGRAM_BOT_TOKEN));
  }

  assert.ok(!JSON.stringify(errorLog.mock.calls).includes(environment.TELEGRAM_BOT_TOKEN));
});

test("Worker routes API requests separately from SPA assets", async () => {
  let assetRequests = 0;
  const workerEnvironment = {
    ...environment,
    ASSETS: {
      async fetch() {
        assetRequests += 1;
        return new Response("SPA content");
      },
    },
  };

  const pageResponse = await worker.fetch(new Request("https://portfolio.example/contact"), workerEnvironment);
  assert.equal(await pageResponse.text(), "SPA content");
  const missingApiResponse = await worker.fetch(new Request("https://portfolio.example/api/missing"), workerEnvironment);
  assert.equal(missingApiResponse.status, 404);
  const contactResponse = await worker.fetch(new Request("https://portfolio.example/api/contact"), workerEnvironment);
  assert.equal(contactResponse.status, 405);
  assert.equal(assetRequests, 1);
});
