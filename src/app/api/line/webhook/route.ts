import crypto from "crypto";
import { NextResponse } from "next/server";

interface LineWebhookEvent {
  type: string;
  replyToken?: string;
  source?: {
    type: "user" | "group" | "room";
    userId?: string;
    groupId?: string;
    roomId?: string;
  };
  message?: {
    type: string;
    text?: string;
  };
}

function verifySignature(body: string, signature: string | null, secret: string): boolean {
  if (!signature) return false;
  const expected = crypto.createHmac("sha256", secret).update(body).digest("base64");
  const expectedBuf = Buffer.from(expected, "utf8");
  const actualBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== actualBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, actualBuf);
}

async function getLineAccessToken(): Promise<string | null> {
  if (process.env.LINE_CHANNEL_ACCESS_TOKEN) {
    return process.env.LINE_CHANNEL_ACCESS_TOKEN;
  }
  const channelId = process.env.LINE_CHANNEL_ID;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  if (channelId && channelSecret) {
    const res = await fetch("https://api.line.me/v2/oauth/accessToken", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: channelId,
        client_secret: channelSecret,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      return data.access_token || null;
    }
  }
  return null;
}

export async function GET() {
  return NextResponse.json({ ok: true, service: "SURI VIP LINE Webhook" });
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const channelSecret = process.env.LINE_CHANNEL_SECRET;
    const signature = request.headers.get("x-line-signature");

    if (channelSecret && !verifySignature(rawBody, signature, channelSecret)) {
      console.warn("⚠️ Invalid LINE webhook signature");
      return NextResponse.json({ error: "Invalid signature" }, { status: 401 });
    }

    const payload = JSON.parse(rawBody || "{}") as { events?: LineWebhookEvent[] };
    const events = Array.isArray(payload.events) ? payload.events : [];

    for (const event of events) {
      const src = event.source;
      if (src) {
        console.log(
          `📩 [LINE WEBHOOK] type=${event.type} sourceType=${src.type} userId=${src.userId || "-"} groupId=${src.groupId || "-"}`
        );
      }

      // Reply with User ID / Group ID when admin sends "/id"
      const text = event.message?.type === "text" ? (event.message.text || "").trim().toLowerCase() : "";
      if (event.type === "message" && text === "/id" && event.replyToken && src) {
        const accessToken = await getLineAccessToken();
        if (accessToken) {
          const lines: string[] = ["🔑 SURI VIP LINE ID:"];
          if (src.groupId) lines.push(`Group ID:\n${src.groupId}`);
          if (src.userId) lines.push(`User ID:\n${src.userId}`);

          await fetch("https://api.line.me/v2/bot/message/reply", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({
              replyToken: event.replyToken,
              messages: [{ type: "text", text: lines.join("\n\n") }],
            }),
          });
        }
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("❌ LINE Webhook Error:", error);
    return NextResponse.json({ error: "Webhook processing failed" }, { status: 500 });
  }
}
