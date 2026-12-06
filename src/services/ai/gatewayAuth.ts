import { authService } from "../authService";

/**
 * Builds same-origin AI gateway headers from the canonical Supabase session.
 * Demo sessions and unauthenticated requests never receive a fabricated token.
 */
export async function getGatewayAuthHeaders(): Promise<Record<string, string>> {
  if (authService.isDemoMode()) {
    throw new Error("Demo mode does not use the authenticated production AI gateway.");
  }

  const result = await authService.getSession();
  const accessToken = result.ok ? result.data?.access_token : undefined;
  if (!accessToken) {
    throw new Error("Sign in to VYRON before using the production AI gateway.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${accessToken}`,
  };
}
