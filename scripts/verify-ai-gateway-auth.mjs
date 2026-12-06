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

assert.match(auth, /Authorization:\s*`Bearer \\?\$\{match\[1\]\}`/, "server must validate the provided bearer token");
assert.match(auth, /\/auth\/v1\/user/, "token must be verified with Supabase Auth");
assert.match(auth, /payload\.id/, "verified Supabase identity must be required");
assert.match(auth, /app_metadata/, "client-editable user metadata must not be trusted");
assert.match(auth, /rest\\/v1\\/profiles\\?select=role&id=eq\\./, "privileged policy changes must resolve the role from the protected profile row");
assert.doesNotMatch(auth, /payload\.user_metadata/, "client-editable user metadata must not supply trusted roles");

assert.match(server, /authenticateSupabaseRequest\(request\)/, "all AI route handling must call the session verifier");
assert.match(server, /path\.startsWith\("\/api\/ai\/"\)/, "the gateway prefix must be guarded centrally");
assert.match(server, /includeProfileRole: path === "\\/api\\/ai\\/override-policy"/, "policy overrides must request a database-backed role check");
assert.match(server, /ADMIN_REQUIRED/, "policy overrides must reject non-admin users");
assert.match(server, /authenticatedUser\?\.role !== "admin"/, "administrator rights must come from verified claims");
assert.doesNotMatch(server, /Access-Control-Allow-Origin.*\*/, "AI routes must not use wildcard cross-origin access");
assert.equal((server.match(/userId: authenticatedUser\?\.id/g) || []).length, 4, "all inference paths must use the verified user ID");

assert.match(clientAuth, /authService\.getSession\(\)/, "client token must come from the canonical auth service");
assert.match(clientAuth, /Authorization:\s*`Bearer \$\{accessToken\}`/, "client must attach the real access token");
assert.match(openAi, /await getGatewayAuthHeaders\(\)/, "OpenAI adapter must authenticate gateway calls");
assert.match(openRouter, /await getGatewayAuthHeaders\(\)/, "OpenRouter adapter must authenticate gateway calls");
assert.match(llmGateway, /await getGatewayAuthHeaders\(\)/, "LLM task service must authenticate gateway calls");

console.log("AI gateway security checks: 18 assertions passed.");
