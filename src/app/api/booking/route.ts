import { NextResponse } from "next/server";

async function getLineAccessToken(): Promise<string | null> {
  if (process.env.LINE_CHANNEL_ACCESS_TOKEN) {
    return process.env.LINE_CHANNEL_ACCESS_TOKEN;
  }
  const channelId = process.env.LINE_CHANNEL_ID;
  const channelSecret = process.env.LINE_CHANNEL_SECRET;
  if (channelId && channelSecret) {
    try {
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
    } catch (e) {
      console.error("Error generating LINE token:", e);
    }
  }
  return null;
}

function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 1) + "…";
}

export async function POST(request: Request) {
  try {
    const data = await request.json();

    const serviceType = String(data.serviceType ?? "").trim();
    const vehicle = String(data.vehicle ?? "").trim();
    const pickup = String(data.pickup ?? "").trim();
    const destination = String(data.destination ?? "").trim();
    const date = String(data.date ?? "").trim();
    const time = String(data.time ?? "").trim();
    const passengers = Number(data.passengers) || 1;
    const luggage = Math.max(0, Number(data.luggage) || 0);
    const name = String(data.name ?? "").trim();
    const phone = String(data.phone ?? "").trim();
    const note = String(data.note ?? "").trim();

    if (!name || !phone) {
      return NextResponse.json(
        {
          success: false,
          notificationSent: false,
          error: "Name and phone number are required.",
        },
        { status: 400 }
      );
    }

    // Log booking data to server console
    console.log("══════════════════════════════════════════════════");
    console.log("🚗 [NEW SURI VIP BOOKING RECEIVED]");
    console.log(`• Service:     ${serviceType}`);
    console.log(`• Vehicle:     ${vehicle}`);
    console.log(`• Pick-up:     ${pickup}`);
    console.log(`• Drop-off:    ${destination}`);
    console.log(`• Date & Time: ${date} at ${time}`);
    console.log(`• Passengers:  ${passengers} | Luggage: ${luggage}`);
    console.log(`• Customer:    ${name} (${phone})`);
    if (note) console.log(`• Note:        ${note}`);
    console.log("══════════════════════════════════════════════════");

    const channelAccessToken = await getLineAccessToken();
    const targetIds = Array.from(
      new Set(
        (process.env.LINE_TARGET_USER_ID || "")
          .split(",")
          .map((id) => id.trim())
          .filter(Boolean)
      )
    );

    // Format phone numbers for direct action links
    const cleanPhone = phone.replace(/[^0-9+]/g, "");
    const phoneDigits = cleanPhone.replace(/\D/g, "");
    let waPhone = cleanPhone;
    if (waPhone.startsWith("0")) {
      waPhone = "66" + waPhone.slice(1);
    } else if (waPhone.startsWith("+")) {
      waPhone = waPhone.slice(1);
    }
    waPhone = waPhone.replace(/\D/g, "");

    // Fail explicitly if LINE credentials are not configured on this environment
    if (!channelAccessToken || targetIds.length === 0) {
      console.error(
        "⚠️ [LINE NOTIFICATION FAILED]: Missing LINE_CHANNEL_ACCESS_TOKEN or LINE_TARGET_USER_ID in environment variables."
      );
      return NextResponse.json(
        {
          success: false,
          notificationSent: false,
          error: "LINE notification service is not configured on the server.",
        },
        { status: 503 }
      );
    }

    // Build Luxury Gold & Black Flex Message (respecting LINE API length limits)
    const altText = truncate(
      `🚗 มีการจองรถใหม่จากคุณ ${name} (${vehicle || "SURI VIP"})`,
      400
    );
    const callButtonLabel = truncate(`📞 โทรหาลูกค้า (${phone})`, 40);

    const flexMessage = {
      type: "flex",
      altText,
      contents: {
        type: "bubble",
        size: "mega",
        header: {
          type: "box",
          layout: "vertical",
          backgroundColor: "#0d0d0f",
          paddingAll: "20px",
          contents: [
            {
              type: "text",
              text: "SURI VIP CHAUFFEUR",
              weight: "bold",
              color: "#d4af37",
              size: "xs",
            },
            {
              type: "text",
              text: "✨ มีคำขอจองรถใหม่!",
              weight: "bold",
              color: "#ffffff",
              size: "xl",
              margin: "sm",
            },
            {
              type: "separator",
              color: "#d4af37",
              margin: "md",
            },
          ],
        },
        body: {
          type: "box",
          layout: "vertical",
          backgroundColor: "#161619",
          paddingAll: "20px",
          spacing: "md",
          contents: [
            {
              type: "box",
              layout: "vertical",
              spacing: "xs",
              contents: [
                {
                  type: "text",
                  text: "🚘 ยานพาหนะที่เลือก",
                  size: "xs",
                  color: "#d4af37",
                  weight: "bold",
                },
                {
                  type: "text",
                  text: vehicle || "ไม่ได้ระบุ",
                  size: "md",
                  color: "#ffffff",
                  weight: "bold",
                  wrap: true,
                },
              ],
            },
            {
              type: "box",
              layout: "vertical",
              spacing: "xs",
              contents: [
                {
                  type: "text",
                  text: "📋 บริการ",
                  size: "xs",
                  color: "#999999",
                },
                {
                  type: "text",
                  text: serviceType || "ไม่ได้ระบุ",
                  size: "sm",
                  color: "#e6e6e6",
                  wrap: true,
                },
              ],
            },
            {
              type: "box",
              layout: "horizontal",
              spacing: "md",
              contents: [
                {
                  type: "box",
                  layout: "vertical",
                  flex: 1,
                  contents: [
                    { type: "text", text: "📅 วันที่เดินทาง", size: "xs", color: "#999999" },
                    { type: "text", text: date || "-", size: "sm", color: "#ffffff", weight: "bold" },
                  ],
                },
                {
                  type: "box",
                  layout: "vertical",
                  flex: 1,
                  contents: [
                    { type: "text", text: "⏰ เวลานัดหมาย", size: "xs", color: "#999999" },
                    { type: "text", text: time || "-", size: "sm", color: "#d4af37", weight: "bold" },
                  ],
                },
              ],
            },
            {
              type: "box",
              layout: "horizontal",
              spacing: "md",
              contents: [
                {
                  type: "box",
                  layout: "vertical",
                  flex: 1,
                  contents: [
                    { type: "text", text: "👥 ผู้โดยสาร", size: "xs", color: "#999999" },
                    { type: "text", text: `${passengers || 1} ท่าน`, size: "sm", color: "#ffffff" },
                  ],
                },
                {
                  type: "box",
                  layout: "vertical",
                  flex: 1,
                  contents: [
                    { type: "text", text: "🧳 สัมภาระ", size: "xs", color: "#999999" },
                    { type: "text", text: `${luggage || 0} ใบ`, size: "sm", color: "#ffffff" },
                  ],
                },
              ],
            },
            {
              type: "separator",
              color: "#2a2a2e",
              margin: "md",
            },
            {
              type: "box",
              layout: "vertical",
              spacing: "xs",
              contents: [
                { type: "text", text: "🟢 จุดรับ (Pick-up)", size: "xs", color: "#22c55e", weight: "bold" },
                { type: "text", text: pickup || "-", size: "sm", color: "#ffffff", wrap: true },
              ],
            },
            {
              type: "box",
              layout: "vertical",
              spacing: "xs",
              contents: [
                { type: "text", text: "🔴 จุดส่ง (Drop-off)", size: "xs", color: "#ef4444", weight: "bold" },
                { type: "text", text: destination || "-", size: "sm", color: "#ffffff", wrap: true },
              ],
            },
            {
              type: "separator",
              color: "#2a2a2e",
              margin: "md",
            },
            {
              type: "box",
              layout: "vertical",
              spacing: "xs",
              contents: [
                { type: "text", text: "👤 ข้อมูลผู้ติดต่อ", size: "xs", color: "#d4af37", weight: "bold" },
                {
                  type: "text",
                  text: `${name || "ลูกค้า"} | 📞 ${phone || "-"}`,
                  size: "sm",
                  color: "#ffffff",
                  weight: "bold",
                },
              ],
            },
            ...(note
              ? [
                  {
                    type: "box",
                    layout: "vertical",
                    spacing: "xs",
                    contents: [
                      { type: "text", text: "📝 หมายเหตุ/เที่ยวบิน", size: "xs", color: "#999999" },
                      { type: "text", text: note, size: "xs", color: "#d1d5db", wrap: true },
                    ],
                  },
                ]
              : []),
          ],
        },
        ...(phoneDigits
          ? {
              footer: {
                type: "box",
                layout: "vertical",
                backgroundColor: "#0d0d0f",
                spacing: "sm",
                contents: [
                  {
                    type: "button",
                    style: "primary",
                    color: "#d4af37",
                    action: {
                      type: "uri",
                      label: callButtonLabel,
                      uri: `tel:${cleanPhone}`,
                    },
                  },
                  ...(waPhone
                    ? [
                        {
                          type: "button",
                          style: "primary",
                          color: "#25D366",
                          action: {
                            type: "uri",
                            label: "💬 ทัก WhatsApp ลูกค้า",
                            uri: `https://wa.me/${waPhone}`,
                          },
                        },
                      ]
                    : []),
                ],
              },
            }
          : {}),
      },
    };

    // Send push message to all configured LINE User IDs / Group IDs in parallel
    const sendResults = await Promise.all(
      targetIds.map(async (to) => {
        try {
          const lineRes = await fetch("https://api.line.me/v2/bot/message/push", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${channelAccessToken}`,
            },
            body: JSON.stringify({
              to,
              messages: [flexMessage],
            }),
          });
          if (!lineRes.ok) {
            const errText = await lineRes.text();
            console.error(`❌ LINE Push API Error (to=${to}):`, errText);
            return { to, ok: false };
          }
          return { to, ok: true };
        } catch (err) {
          console.error(`❌ LINE Push Network Error (to=${to}):`, err);
          return { to, ok: false };
        }
      })
    );

    const sentCount = sendResults.filter((r) => r.ok).length;
    if (sentCount === 0) {
      return NextResponse.json(
        {
          success: false,
          notificationSent: false,
          error: "LINE Push API failed for all recipients.",
        },
        { status: 502 }
      );
    }

    console.log(`✅ [LINE NOTIFICATION SENT SUCCESSFULLY] (${sentCount}/${targetIds.length} recipients)`);
    return NextResponse.json({
      success: true,
      notificationSent: true,
      recipientsSent: sentCount,
      recipientsTotal: targetIds.length,
      message: "Booking received and notification sent to admin via LINE!",
    });
  } catch (error) {
    console.error("❌ Server Booking API Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
