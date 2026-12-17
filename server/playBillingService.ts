import crypto from "crypto";

interface ServiceAccountCredentials {
  kind: "service_account";
  client_email: string;
  private_key: string;
  token_uri?: string;
}

interface OAuthClientCredentials {
  kind: "oauth_client";
  client_id: string;
  client_secret: string;
  refresh_token: string;
  token_uri?: string;
}

type PlayAuthCredentials = ServiceAccountCredentials | OAuthClientCredentials;

interface CachedAccessToken {
  accessToken: string;
  expiresAtMs: number;
  cacheKey: string;
}

let cachedToken: CachedAccessToken | null = null;

export function getPlayPackageName(): string {
  const raw = (process.env.GOOGLE_PLAY_PACKAGE_NAME || "com.nutricoach.nutrition.coach").trim();
  return /^[a-zA-Z0-9._-]+$/.test(raw) ? raw : "com.nutricoach.nutrition.coach";
}

export function getPlayProductSkus() {
  const monthly = (
    process.env.GOOGLE_PLAY_PRODUCT_MONTHLY ||
    process.env.VITE_PLAY_PRODUCT_MONTHLY ||
    "nutricoach_premium_monthly"
  ).trim();
  const yearly = (
    process.env.GOOGLE_PLAY_PRODUCT_YEARLY ||
    process.env.VITE_PLAY_PRODUCT_YEARLY ||
    "nutricoach_premium_yearly"
  ).trim();
  return { monthly, yearly };
}

function parsePlayCredentials(): PlayAuthCredentials | null {
  const rawJson = (process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || "").trim();
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (
        parsed &&
        typeof parsed.client_email === "string" &&
        typeof parsed.private_key === "string" &&
        parsed.client_email.includes("@") &&
        parsed.private_key.includes("BEGIN")
      ) {
        return {
          kind: "service_account",
          client_email: parsed.client_email.trim(),
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
          token_uri:
            typeof parsed.token_uri === "string" && parsed.token_uri.startsWith("https://")
              ? parsed.token_uri
              : "https://oauth2.googleapis.com/token",
        };
      }
    } catch {
      console.warn("[PlayBilling] Invalid GOOGLE_PLAY_SERVICE_ACCOUNT_JSON format");
    }
  }

  const clientEmail = (process.env.GOOGLE_PLAY_CLIENT_EMAIL || "").trim();
  const privateKey = (process.env.GOOGLE_PLAY_PRIVATE_KEY || "").trim();
  if (clientEmail && privateKey && clientEmail.includes("@")) {
    return {
      kind: "service_account",
      client_email: clientEmail,
      private_key: privateKey.replace(/\\n/g, "\n"),
      token_uri: "https://oauth2.googleapis.com/token",
    };
  }

  const oauthClientId = (process.env.GOOGLE_PLAY_CLIENT_ID || "").trim();
  const oauthClientSecret = (process.env.GOOGLE_PLAY_CLIENT_SECRET || "").trim();
  const oauthRefreshToken = (process.env.GOOGLE_PLAY_REFRESH_TOKEN || "").trim();
  if (oauthClientId && oauthClientSecret && oauthRefreshToken) {
    return {
      kind: "oauth_client",
      client_id: oauthClientId,
      client_secret: oauthClientSecret,
      refresh_token: oauthRefreshToken,
      token_uri: "https://oauth2.googleapis.com/token",
    };
  }

  return null;
}

export function getPlayBillingConfig() {
  const creds = parsePlayCredentials();
  const skus = getPlayProductSkus();

  return {
    configured: Boolean(creds),
    authMode: creds?.kind || null,
    packageName: getPlayPackageName(),
    skus,
    billingMethod: "https://play.google.com/billing",
  };
}

function base64UrlEncode(input: string | Buffer): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getGooglePlayAccessToken(creds: PlayAuthCredentials): Promise<string> {
  const nowMs = Date.now();
  const cacheKey =
    creds.kind === "service_account" ? creds.client_email : `oauth:${creds.client_id}`;

  if (
    cachedToken &&
    cachedToken.cacheKey === cacheKey &&
    cachedToken.expiresAtMs - 60_000 > nowMs
  ) {
    return cachedToken.accessToken;
  }

  const tokenEndpoint = creds.token_uri || "https://oauth2.googleapis.com/token";
  let body: URLSearchParams;

  if (creds.kind === "service_account") {
    const nowSec = Math.floor(nowMs / 1000);
    const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
    const claimSet = base64UrlEncode(
      JSON.stringify({
        iss: creds.client_email,
        scope: "https://www.googleapis.com/auth/androidpublisher",
        aud: tokenEndpoint,
        iat: nowSec,
        exp: nowSec + 3600,
      })
    );

    const signingInput = `${header}.${claimSet}`;
    const signer = crypto.createSign("RSA-SHA256");
    signer.update(signingInput);
    signer.end();
    const signature = base64UrlEncode(signer.sign(creds.private_key));
    const assertion = `${signingInput}.${signature}`;

    body = new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    });
  } else {
    body = new URLSearchParams({
      client_id: creds.client_id,
      client_secret: creds.client_secret,
      refresh_token: creds.refresh_token,
      grant_type: "refresh_token",
    });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  const res = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));

  const data: any = await res.json().catch(() => ({}));
  if (!res.ok || !data?.access_token) {
    throw new Error(data?.error_description || data?.error || "OAuth Google Play token error");
  }

  const expiresInSec = typeof data.expires_in === "number" ? data.expires_in : 3500;
  cachedToken = {
    accessToken: data.access_token,
    expiresAtMs: nowMs + expiresInSec * 1000,
    cacheKey,
  };

  return data.access_token;
}

export async function verifyAndAcknowledgePlaySubscription(params: {
  purchaseToken: string;
  sku?: string;
  userEmail?: string;
}) {
  const token = (params.purchaseToken || "").trim();
  if (!token || token.length < 8 || token.length > 1024 || !/^[A-Za-z0-9._-]+$/.test(token)) {
    throw new Error("Jeton d'achat Google Play invalide.");
  }

  const requestedSku = (params.sku || "").trim();
  if (requestedSku && (requestedSku.length > 128 || !/^[a-zA-Z0-9._-]+$/.test(requestedSku))) {
    throw new Error("Identifiant produit Google Play invalide.");
  }

  const packageName = getPlayPackageName();
  const creds = parsePlayCredentials();
  const skus = getPlayProductSkus();

  if (!creds) {
    return {
      configured: false,
      verified: false,
      isPremium: false,
      provider: "google_play" as const,
      packageName,
      sku: requestedSku || skus.monthly,
      message:
        "Les identifiants Google Play serveur (OAuth ou compte de service) ne sont pas encore configurés.",
    };
  }

  const accessToken = await getGooglePlayAccessToken(creds);
  const subV2Url = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    packageName
  )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(token)}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10_000);
  const subRes = await fetch(subV2Url, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: "application/json",
    },
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));

  const subData: any = await subRes.json().catch(() => ({}));
  if (!subRes.ok) {
    const errMsg = subData?.error?.message || `Google Play API status ${subRes.status}`;
    return {
      configured: true,
      verified: false,
      isPremium: false,
      provider: "google_play" as const,
      packageName,
      sku: requestedSku || skus.monthly,
      message: errMsg,
    };
  }

  const state: string = subData?.subscriptionState || "SUBSCRIPTION_STATE_UNSPECIFIED";
  const lineItems: any[] = Array.isArray(subData?.lineItems) ? subData.lineItems : [];
  const firstLine = lineItems[0] || {};
  const resolvedSku: string = firstLine?.productId || requestedSku || skus.monthly;
  const expiryTime: string | undefined = firstLine?.expiryTime;
  const expiryMs = expiryTime ? Date.parse(expiryTime) : NaN;
  const notExpired = !Number.isFinite(expiryMs) || expiryMs > Date.now();

  const isActiveState =
    (state === "SUBSCRIPTION_STATE_ACTIVE" || state === "SUBSCRIPTION_STATE_IN_GRACE_PERIOD") &&
    notExpired;

  let acknowledged = subData?.acknowledgementState === "ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED";

  // Automatically acknowledge valid purchases so Google Play never auto-refunds after 3 days
  if (isActiveState && !acknowledged && resolvedSku) {
    const ackUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
      packageName
    )}/purchases/subscriptions/${encodeURIComponent(resolvedSku)}/tokens/${encodeURIComponent(
      token
    )}:acknowledge`;

    const ackController = new AbortController();
    const ackTimeout = setTimeout(() => ackController.abort(), 8_000);
    try {
      const ackRes = await fetch(ackUrl, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          developerPayload: params.userEmail
            ? `nutricoach:${params.userEmail.slice(0, 120)}`
            : "nutricoach:play-billing",
        }),
        signal: ackController.signal,
      }).finally(() => clearTimeout(ackTimeout));

      if (ackRes.ok) {
        acknowledged = true;
      } else {
        const ackErr = await ackRes.text().catch(() => "");
        console.warn("[PlayBilling] Acknowledge warning:", ackRes.status, ackErr);
      }
    } catch (ackError) {
      console.warn("[PlayBilling] Acknowledge request failed:", ackError);
    }
  }

  return {
    configured: true,
    verified: isActiveState,
    isPremium: isActiveState,
    provider: "google_play" as const,
    packageName,
    sku: resolvedSku,
    subscriptionState: state,
    expiryTime,
    autoRenewing: Boolean(firstLine?.autoRenewingPlan?.autoRenewEnabled),
    acknowledged,
  };
}
