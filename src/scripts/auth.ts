/**
 * One-time Google OAuth2 authentication flow.
 * Run once with: npm run auth
 *
 * Opens your browser → you log in → tokens saved to .google-tokens.json
 */
import http from "http";
import { createOAuth2Client, REDIRECT_URI, SCOPES, saveTokens } from "../auth/googleAuth";
import { config } from "../utils/config";

async function main() {
  const auth = createOAuth2Client();

  const authUrl = auth.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent", // force refresh_token to be returned
  });

  console.log("\n🔐 Google Authentication\n");
  console.log("Open this URL in your browser:\n");
  console.log(authUrl);
  console.log(`\nWaiting for callback on ${REDIRECT_URI} ...\n`);

  // Start a temporary local server to catch the OAuth callback
  const code = await new Promise<string>((resolve, reject) => {
    const server = http.createServer((req, res) => {
      if (!req.url) return;

      const params = new URL(req.url, REDIRECT_URI).searchParams;
      const code = params.get("code");
      const error = params.get("error");

      if (error) {
        res.end(`❌ Auth error: ${error}`);
        server.close();
        reject(new Error(`OAuth error: ${error}`));
        return;
      }

      if (code) {
        res.end("✅ Authentication complete. You can close this tab.");
        server.close();
        resolve(code);
      }
    });

    server.listen(config.google.redirectPort, () => {
      console.log(`Listening on port ${config.google.redirectPort}...`);
    });

    server.on("error", reject);
  });

  const { tokens } = await auth.getToken(code);
  await saveTokens(tokens as Record<string, unknown>);

  console.log("\n✅ Authentication complete! You can now run: npm run dev\n");
}

main().catch((err) => {
  console.error("Auth failed:", err.message);
  process.exit(1);
});
