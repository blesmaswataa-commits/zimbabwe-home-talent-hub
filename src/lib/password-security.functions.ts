import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { limit } from "./marketplace.server";

const passwordHashRangeSchema = z.object({
  prefix: z.string().regex(/^[A-F0-9]{5}$/i),
  suffix: z.string().regex(/^[A-F0-9]{35}$/i),
});

// Receives only the 5-character hash prefix and compares the suffix server-side.
// The plaintext password and its complete hash never leave the user's browser.
export const checkPasswordExposure = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => passwordHashRangeSchema.parse(data))
  .handler(async ({ data }) => {
    // Limit public password-range checks by client IP to prevent abuse of the HIBP proxy.
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    await limit(supabaseAdmin, "password-check", 20);
    const response = await fetch(`https://api.pwnedpasswords.com/range/${data.prefix.toUpperCase()}`, {
      headers: { "Add-Padding": "true", "User-Agent": "HomeStaff-Zimbabwe/1.0" },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("Password security check is temporarily unavailable. Please try again.");
    const body = await response.text();
    const target = data.suffix.toUpperCase();
    let count = 0;
    for (const line of body.split(/\r?\n/)) {
      const separator = line.indexOf(":");
      if (separator < 0 || line.slice(0, separator).toUpperCase() !== target) continue;
      const occurrences = Number(line.slice(separator + 1));
      if (Number.isSafeInteger(occurrences) && occurrences > 0) count = occurrences;
      break;
    }
    return { compromised: count > 0, count };
  });
