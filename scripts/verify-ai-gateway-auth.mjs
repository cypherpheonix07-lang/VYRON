import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const [auth, server, clientAuth, openAi, openRouter, llmGateway] = await Promise.all([
  readFile("src/server/ai/requestAuth.ts", "utf8"),
  readFile("src/server.ts", "utf8"),
  readFile("src/services/ai/gatewayAuth.ts", "utf8"),
  readFile("src/services/ai/adapters/openAiAdapter.ts", "utf8"),
  readFile("src/services/ai/adapters/openRouterAdapter.ts", "utf8"),
  readFile("src/services/llmGateway.ts", "utf8"),
]);

assert.ok(auth.includes("Authorization: `Bearer ${match[1]}`"), "server must validate the provided bearer token");
assert.ok(auth.includes("/auth/v1/user"), "token must be verified with Supabase Auth");
assert.ok(auth.includes("payload.id"), "verified Supabase identity must be required");
assert.ok(auth.includes("app_metadata"), "client-editable user metadata must not be trusted");
assert.ok(auth.includes("/rest/v1/profiles?select=role&id=eq."), "privileged policy changes must resolve the role from the protected profile row");
assert.ok(!auth.includes("payload.user_metadata"), "client-editable user metadata must not supply trusted roles");

assert.ok(server.includes("authenticateSupabaseRequest(request, {"), "all AI route handling must call the session verifier");
assert.ok(server.includes('path.startsWith("/api/ai/")'), "the gateway prefix must be guarded centrally");
assert.ok(server.includes('includeProfileRole: path === "/api/ai/override-policy"'), "policy overrides must request a database-backed role check");
assert.ok(server.includes("ADMIN_REQUIRED"), "policy overrides must reject non-admin users");
assert.ok(server.includes('authenticatedUser?.role !== "admin"'), "administrator rights must come from verified claims");
assert.ok(!server.includes('"Access-Control-Allow-Origin": "*"'), "AI routes must not use wildcard cross-origin access");
assert.equal((server.match(/userId: authenticatedUser\?\.id/g) || []).length, 4, "all inference paths must use the verified user ID");

assert.ok(clientAuth.includes("authService.getSession()"), "client token must come from the canonical auth service");
assert.ok(clientAuth.includes("Authorization: `Bearer ${accessToken}`"), "client must attach the real access token");
assert.ok(openAi.includes("await getGatewayAuthHeaders()"), "OpenAI adapter must authenticate gateway calls");
assert.ok(openRouter.includes("await getGatewayAuthHeaders()"), "OpenRouter adapter must authenticate gateway calls");
assert.ok(llmGateway.includes("await getGatewayAuthHeaders()"), "LLM task service must authenticate gateway calls");

console.log("AI gateway security checks: 18 assertions passed.");
