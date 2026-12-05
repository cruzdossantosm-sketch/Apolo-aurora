import { createFileRoute } from "@tanstack/react-router";
import { handlePanic } from "@/lib/panic.server";

export const Route = createFileRoute("/api/panic")({
  server: { handlers: { POST: ({ request }) => handlePanic(request) } },
});
