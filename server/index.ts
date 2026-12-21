import { handleContactRequest } from "./contact.ts";
import type { TelegramEnvironment } from "./contact.ts";

interface WorkerEnvironment extends TelegramEnvironment {
  ASSETS: {
    fetch: (request: Request) => Promise<Response>;
  };
}

export default {
  async fetch(request: Request, environment: WorkerEnvironment): Promise<Response> {
    const { pathname } = new URL(request.url);

    if (pathname === "/api/contact") {
      return handleContactRequest(request, environment);
    }

    if (pathname.startsWith("/api/")) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }

    return environment.ASSETS.fetch(request);
  },
};
