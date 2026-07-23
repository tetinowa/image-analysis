export function toApiError(error: unknown, fallback: string) {
  const raw = error instanceof Error ? error.message : String(error);
  const lower = raw.toLowerCase();

  const has = (...keywords: string[]) =>
    keywords.some((keyword) => lower.includes(keyword));

  if (
    has(
      "quota",
      "exceeded",
      "insufficient",
      "credits",
      "billing",
      "payment",
      "402",
      "resource_exhausted",
      "429",
      "rate limit",
      "too many requests"
    )
  ) {
    return {
      status: 402,
      message:
        "The free usage is finished. You need to add credits to keep using this.",
    };
  }

  if (
    has(
      "api key",
      "apikey",
      "auto-router",
      "token",
      "unauthorized",
      "401",
      "403",
      "permission",
      "authentication",
      "not configured"
    )
  ) {
    return {
      status: 401,
      message: "The AI key is missing or wrong. Please check the API key.",
    };
  }

  if (
    has(
      "fetch failed",
      "network",
      "timeout",
      "timed out",
      "enotfound",
      "econnrefused",
      "socket"
    )
  ) {
    return {
      status: 503,
      message: "Cannot reach the AI service. Please check your internet and try again.",
    };
  }

  return { status: 500, message: fallback };
}
