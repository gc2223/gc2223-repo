import { EmailMessage } from "cloudflare:email";

const DEST_EMAIL = "あなたの受信メールアドレス@gmail.com";
const FROM_EMAIL = "info@gc2223.com";

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // 1) お見積りフォーム送信（POST /api/contact）
    if (url.pathname === "/api/contact") {
      return handleContact(request, env);
    }

    // 2) それ以外は mitsuru_page/ の静的アセット（index.html, /privacy/, /terms/）を配信
    return env.ASSETS.fetch(request);
  },
};

async function handleContact(request, env) {
  if (request.method !== "POST") {
    return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405);
  }

  let data;
  try {
    data = await request.json();
  } catch {
    return jsonResponse({ ok: false, error: "Invalid JSON" }, 400);
  }

  const name = String(data.name || "").trim();
  const email = String(data.email || "").trim();
  const location = String(data.location || "未入力").trim();
  const category = String(data.category || "未選択").trim();
  const message = String(data.message || "").trim();

  if (!name || !email || !message) {
    return jsonResponse({ ok: false, error: "必須項目が不足しています" }, 400);
  }

  const subject = `【お見積り依頼】${category}（${name}様）`;
  const encodedSubject = `=?UTF-8?B?${toBase64Utf8(subject)}?=`;

  const bodyText = [
    "【満電気工事】ホームページより新規お問い合わせがありました。",
    "",
    `■ お名前: ${name}`,
    `■ メール: ${email}`,
    `■ ご住所: ${location}`,
    `■ 工事種別: ${category}`,
    "■ ご相談内容:",
    message,
  ].join("\n");

  const rawMime = [
    `From: "満電気工事 お見積り受付" <${FROM_EMAIL}>`,
    `To: <${DEST_EMAIL}>`,
    `Reply-To: ${email}`,
    `Subject: ${encodedSubject}`,
    "MIME-Version: 1.0",
    "Content-Type: text/plain; charset=UTF-8",
    "",
    bodyText,
  ].join("\r\n");

  try {
    const msg = new EmailMessage(FROM_EMAIL, DEST_EMAIL, rawMime);
    await env.CONTACT_MAILER.send(msg);
    return jsonResponse({ ok: true }, 200);
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) }, 500);
  }
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

function jsonResponse(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=UTF-8" },
  });
}
