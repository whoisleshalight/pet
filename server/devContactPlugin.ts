import type { Plugin } from "vite";
import { handleContactRequest, maximumContactBodyBytes } from "./contact.ts";
import type { TelegramEnvironment } from "./contact.ts";

export function devContactPlugin(environment: TelegramEnvironment): Plugin {
  return {
    name: "contact-api",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use(async (incoming, outgoing, next) => {
        const requestUrl = new URL(incoming.url ?? "/", `http://${incoming.headers.host ?? "localhost"}`);

        if (requestUrl.pathname !== "/api/contact") {
          next();
          return;
        }

        try {
          const chunks: Buffer[] = [];
          let totalBytes = 0;

          for await (const chunk of incoming) {
            if (!Buffer.isBuffer(chunk)) {
              throw new Error("Unexpected request body encoding.");
            }

            totalBytes += chunk.byteLength;

            if (totalBytes > maximumContactBodyBytes) {
              outgoing.writeHead(413, { "Content-Type": "application/json", "Cache-Control": "no-store" });
              outgoing.end(JSON.stringify({ error: "The request is too large." }));
              return;
            }

            chunks.push(chunk);
          }

          const headers = new Headers();

          for (const [name, value] of Object.entries(incoming.headers)) {
            if (value !== undefined) {
              headers.set(name, Array.isArray(value) ? value.join(", ") : value);
            }
          }

          const method = incoming.method ?? "GET";
          const body = method === "GET" || method === "HEAD" ? undefined : Buffer.concat(chunks).toString("utf8");
          const request = new Request(requestUrl, { method, headers, body });
          const response = await handleContactRequest(request, environment);

          outgoing.writeHead(response.status, Object.fromEntries(response.headers));
          outgoing.end(await response.text());
        } catch {
          server.config.logger.error("The local contact API could not process the request.");
          outgoing.writeHead(500, { "Content-Type": "application/json", "Cache-Control": "no-store" });
          outgoing.end(JSON.stringify({ error: "Unable to process your message." }));
        }
      });
    },
  };
}
