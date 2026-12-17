import test from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import { encryptSecret, decryptSecret, sha256Hex } from "../src/lib/crypto";
import { buildAllTemplates } from "../src/lib/templates-catalog";
import { PLANS, getEffectiveTrackingSlots } from "../src/lib/plans";

const BASE = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";

test("AES-256-GCM encryption round-trip", () => {
  const secret = "123456789:AAH_test_bot_token_secret_value";
  const enc = encryptSecret(secret);
  assert.notEqual(enc, secret);
  assert.equal(enc.split(":").length, 3);
  assert.equal(decryptSecret(enc), secret);
});

test("110-template catalog generation and plan gating", () => {
  const tpls = buildAllTemplates();
  assert.equal(tpls.length, 110);
  assert.equal(tpls.filter((t) => t.category === "Gaming").length, 10);
  assert.equal(tpls.filter((t) => t.minPlan === "FREE").length, 7);
  assert.equal(tpls.filter((t) => t.minPlan === "STARTER").length, 18);
  assert.equal(tpls.filter((t) => t.minPlan === "GROWTH").length, 33);
  assert.equal(tpls.filter((t) => t.minPlan === "PRO").length, 52);
  assert.equal(PLANS.GROWTH.trackingSlots, 8);
  assert.equal(
    getEffectiveTrackingSlots({ planTier: "FREE", trialEndsAt: new Date(Date.now() + 3600_000) }),
    1,
  );
});

test("Full SaaS API E2E: Auth, Builder, Tracking, Telegram Webhook, Analytics, Billing, Admin", async () => {
  let cookie = "";
  let csrf = "";

  async function req(path: string, method = "GET", body?: unknown) {
    const res = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(cookie ? { Cookie: cookie } : {}),
        ...(method !== "GET" && csrf ? { "X-CSRF-Token": csrf } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    });
    const setCookie = res.headers.get("set-cookie");
    if (setCookie) {
      cookie = setCookie.split(";")[0];
    }
    const data = await res.json().catch(() => ({}));
    if (data?.csrf) csrf = data.csrf;
    return { status: res.status, data };
  }

  // 1. Signup OTP + Signup
  const email = `e2e_${Date.now()}@pulsepage.io`;
  const password = "PulseTestPassword2026!";
  const otpRes = await req("/api/auth/signup-code", "POST", { email, password, phone: "9876543210" });
  assert.equal(otpRes.status, 200);
  assert.ok(otpRes.data.devCode, "Dev OTP should be returned in non-production");

  const signupRes = await req("/api/auth/signup", "POST", {
    email,
    password,
    phone: "9876543210",
    code: otpRes.data.devCode,
    name: "E2E Tester",
  });
  assert.equal(signupRes.status, 200);
  assert.ok(csrf.length > 10);

  // 2. Verify /api/me
  const meRes = await req("/api/me");
  assert.equal(meRes.status, 200);
  assert.equal(meRes.data.user.email, email);
  assert.equal(meRes.data.workspace.planTier, "FREE");

  // 3. Admin endpoint should reject non-admin with 403
  const nonAdminRes = await req("/api/admin");
  assert.equal(nonAdminRes.status, 403);

  // 4. Create Subdomain & Landing Page
  const subName = `sub${Date.now().toString().slice(-6)}`;
  const subRes = await req("/api/subdomains", "POST", { name: subName });
  assert.equal(subRes.status, 201);

  const tplRes = await req("/api/templates");
  assert.equal(tplRes.status, 200);
  assert.equal(tplRes.data.templates.length, 110);
  const freeTpl = tplRes.data.templates[0];

  const pageRes = await req("/api/pages", "POST", {
    name: "E2E Community Page",
    subdomainId: subRes.data.subdomain.id,
    templateId: freeTpl.id,
  });
  assert.equal(pageRes.status, 201);
  const pageId = pageRes.data.page.id;
  const pageSlug = pageRes.data.page.slug;

  // 5. Create Smart Tracking Connection (offline mode for test)
  const connRes = await req("/api/connections", "POST", {
    label: "Test Channel",
    telegramChatId: "-1001234567890",
    botToken: "123456789:AAH_FakeTestTokenForLocalE2EVerification12345",
    metaPixelId: "123456789012345",
    metaToken: "EAAG_FakeMetaConversionsApiTokenForTesting1234567890",
    conversionEvent: "Subscribe",
    autoApprove: false,
    skipLiveCheck: true,
  });
  assert.equal(connRes.status, 201);
  const connId = connRes.data.connection.id;

  // 6. Attach Smart Tracking to Page & Publish
  const saveRes = await req(`/api/pages/${pageId}`, "PUT", {
    name: "E2E Community Page Updated",
    trackingMode: "TELEGRAM",
    connectionId: connId,
  });
  assert.equal(saveRes.status, 200);

  const pubRes = await req(`/api/pages/${pageId}/publish`, "POST");
  assert.equal(pubRes.status, 200);
  assert.equal(pubRes.data.versionNum, 1);

  // Verify published page HTML renders
  const liveHtmlRes = await fetch(`${BASE}/p/${subName}/${pageSlug}`);
  assert.equal(liveHtmlRes.status, 200);
  const liveHtml = await liveHtmlRes.text();
  assert.ok(liveHtml.includes("pp-track.js"));

  // 7. Public Visit + Join Click (distinct from Join Request!)
  const visitorId = `v_e2e_${Date.now()}`;
  const visitRes = await req("/api/public/visit", "POST", {
    pageId,
    visitorId,
    utmSource: "meta_test",
  });
  assert.equal(visitRes.status, 200);

  const clickRes = await req("/api/public/join-click", "POST", {
    pageId,
    visitorId,
    utmSource: "meta_test",
  });
  assert.equal(clickRes.status, 200);
  assert.ok(clickRes.data.clickToken);

  // 8. Simulate Telegram chat_join_request Webhook
  const tgWebhookRes = await req(`/api/webhooks/telegram/${connId}`, "POST", {
    chat_join_request: {
      chat: { id: -1001234567890 },
      from: { id: 99887766, username: "e2e_tg_user" },
    },
  });
  assert.equal(tgWebhookRes.status, 200);
  assert.ok(tgWebhookRes.data.joinRequestEventId);
  assert.ok(tgWebhookRes.data.conversionEventId);

  // 9. Verify Analytics reflects separate counts
  const analyticsRes = await req(`/api/analytics?page=${pageId}`);
  assert.equal(analyticsRes.status, 200);
  assert.equal(analyticsRes.data.summary.visitors, 1);
  assert.equal(analyticsRes.data.summary.joinClicks, 1);
  assert.equal(analyticsRes.data.summary.joinRequests, 1);

  // 10. Razorpay Billing Order + Signature Verify -> Plan Upgrade
  const orderRes = await req("/api/billing/order", "POST", {
    planTier: "GROWTH",
    billingPeriod: "MONTHLY",
    promoCode: "PULSE20",
  });
  assert.equal(orderRes.status, 200);
  assert.equal(orderRes.data.amountInr, 3999); // 4999 * 0.8 = 3999

  const payId = `pay_e2e_${Date.now()}`;
  const secret = process.env.RAZORPAY_KEY_SECRET || "rzp_test_secret";
  const sig = crypto.createHmac("sha256", secret).update(`${orderRes.data.orderId}|${payId}`).digest("hex");

  const verifyRes = await req("/api/billing/verify", "POST", {
    razorpay_order_id: orderRes.data.orderId,
    razorpay_payment_id: payId,
    razorpay_signature: sig,
  });
  assert.equal(verifyRes.status, 200);
  assert.equal(verifyRes.data.planTier, "GROWTH");

  // 11. Admin Login & Admin API check
  const adminLogin = await req("/api/auth/login", "POST", {
    email: "admin@pulsepage.io",
    password: "AdminPulse2026!",
  });
  assert.equal(adminLogin.status, 200);
  const adminData = await req("/api/admin");
  assert.equal(adminData.status, 200);
  assert.ok(adminData.data.users.length >= 2);
});
