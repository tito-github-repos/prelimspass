// lib/turnstile.ts

/** Verifies a Cloudflare Turnstile token. Shared by login + registration. */
export async function verifyTurnstileToken(
  token: string,
  remoteIp?: string,
): Promise<boolean> {
  try {
    if (!process.env.TURNSTILE_SECRET_KEY) {
      console.error("TURNSTILE_SECRET_KEY is missing");
      return false; // fail closed
    }

    const formData = new URLSearchParams();
    formData.append("secret", process.env.TURNSTILE_SECRET_KEY as string);
    formData.append("response", token);
    if (remoteIp) formData.append("remoteip", remoteIp);

    const res = await fetch(
      "https://challenges.cloudflare.com/turnstile/v0/siteverify",
      { method: "POST", body: formData },
    );
    const data = await res.json();
    if (data.success !== true) {
      // e.g. ["invalid-input-secret"], ["timeout-or-duplicate"], ["invalid-input-response"]
      console.error("Turnstile siteverify rejected:", data["error-codes"], {
        hostname: data.hostname,
      });
    }
    return data.success === true;
  } catch (err) {
    console.error("Turnstile verification error:", err);
    return false; // fail closed
  }
}

/** Best-effort client IP (optional input for siteverify). */
export function getClientIp(req: Request): string | undefined {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    undefined
  );
}