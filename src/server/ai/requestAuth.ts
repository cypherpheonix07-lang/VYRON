/**
 * VYRON server-side Supabase session verifier.
 *
 * Verifies the caller's access token with Supabase Auth instead of trusting
 * client-supplied user IDs, roles, or profile metadata. Only app_metadata is
 * considered for trusted authorization claims; user_metadata is user-editable.
 */

export interface AuthenticatedSupabaseUser {
  id: string;
  email?: string;
  role?: string;
}

export type SupabaseAuthenticationResult =
  | { ok: true; user: AuthenticatedSupabaseUser }
  | { ok: false; response: Response };

function jsonError(status: number, code: string, message: string): Response {
  return new Response(JSON.stringify({ ok: false, error: { code, message } }), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

export async function authenticateSupabaseRequest(
  request: Request,
): Promise<SupabaseAuthenticationResult> {
  const authorization = request.headers.get("authorization") || "";
  const match = /^Bearer\s+([^\s]+)$/i.exec(authorization);
  if (!match?.[1] || match[1].length > 8192) {
    return {
      ok: false,
      response: jsonError(401, "AUTH_REQUIRED", "A valid signed-in VYRON session is required."),
    };
  }

  const env = process.env;
  const supabaseUrl = (
    env["SUPABASE_URL"] ||
    env["VITE_SUPABASE_URL"] ||
    ""
  ).replace(/\/+$/, "");
  const anonKey =
    env["SUPABASE_ANON_KEY"] ||
    env["SUPABASE_PUBLISHABLE_KEY"] ||
    env["VITE_SUPABASE_ANON_KEY"] ||
    env["VITE_SUPABASE_PUBLISHABLE_KEY"] ||
    "";

  if (!supabaseUrl || !anonKey) {
    return {
      ok: false,
      response: jsonError(
        503,
        "AUTH_SERVICE_NOT_CONFIGURED",
        "The server authentication verifier is not configured.",
      ),
    };
  }

  try {
    const verification = await fetch(`${supabaseUrl}/auth/v1/user`, {
      method: "GET",
      headers: {
        apikey: anonKey,
        Authorization: `Bearer ${match[1]}`,
        Accept: "application/json",
      },
      signal: AbortSignal.timeout(8000),
    });

    if (!verification.ok) {
      return {
        ok: false,
        response: jsonError(401, "INVALID_SESSION", "Your VYRON session is invalid or expired. Sign in again."),
      };
    }

    const payload = await verification.json() as {
      id?: unknown;
      email?: unknown;
      app_metadata?: unknown;
    };

    if (typeof payload.id !== "string" || !payload.id.trim()) {
      return {
        ok: false,
        response: jsonError(401, "INVALID_SESSION", "Supabase did not return a verified user identity."),
      };
    }

    const appMetadata =
      payload.app_metadata && typeof payload.app_metadata === "object"
        ? payload.app_metadata as Record<string, unknown>
        : {};
    const role = typeof appMetadata["role"] === "string"
      ? appMetadata["role"].toLowerCase().trim()
      : undefined;

    return {
      ok: true,
      user: {
        id: payload.id,
        ...(typeof payload.email === "string" ? { email: payload.email } : {}),
        // This field comes from Supabase app_metadata, never user-editable metadata.
        ...(role ? { role } : {}),
      },
    };
  } catch {
    return {
      ok: false,
      response: jsonError(
        503,
        "AUTH_VERIFICATION_UNAVAILABLE",
        "The authentication service could not be reached. Retry shortly.",
      ),
    };
  }
}
