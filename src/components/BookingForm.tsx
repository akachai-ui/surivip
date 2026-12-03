"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";
import { useLanguage } from "@/context/LanguageContext";

interface BookingData {
  serviceId: string;
  vehicleId: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  name: string;
  phone: string;
  note: string;
}

interface SubmittedBookingSummary {
  serviceType: string;
  vehicle: string;
  pickup: string;
  destination: string;
  date: string;
  time: string;
  passengers: number;
  luggage: number;
  name: string;
  phone: string;
  note: string;
}

const SERVICE_OPTIONS = [
  { id: "airport", th: "รับ-ส่งสนามบิน (Airport Transfer)", en: "Airport Transfer" },
  { id: "charter", th: "เหมารถรายวัน / เดินทางต่างจังหวัด (Private Charter)", en: "Private Charter (Daily / Cross-Province)" },
  { id: "ayutthaya", th: "ทัวร์อยุธยา เมืองมรดกโลก (Ayutthaya Tour)", en: "Ayutthaya Heritage Tour" },
  { id: "samut-songkhram", th: "ทัวร์สมุทรสงคราม ตลาดร่มหุบ (Samut Songkhram)", en: "Samut Songkhram Cultural Tour" },
  { id: "family-fun", th: "ทัวร์ Safari World & สวนน้ำ (Family Fun)", en: "Bangkok Family Fun Tour" },
  { id: "dinner-cruise", th: "ทัวร์ Safari World & ดินเนอร์ครูซ (Dinner Cruise)", en: "Bangkok Must-Do & Dinner Cruise" },
  { id: "custom", th: "เส้นทางอื่นๆ กำหนดเอง (Custom Route)", en: "Custom Route / Tailored Journey" },
] as const;

const VEHICLE_OPTIONS = [
  { id: "sedan", th: "รถเก๋งซีดาน VIP / Camry (1-3 ท่าน)", en: "Executive Sedan / Camry (1-3 Guests)" },
  { id: "suv", th: "Luxury SUV 7 ที่นั่ง (1-5 ท่าน)", en: "Luxury SUV (1-5 Guests)" },
  { id: "vip-van", th: "VIP Van 10 ที่นั่ง (6-9 ท่าน)", en: "VIP Van (6-9 Guests)" },
] as const;

const INITIAL_FORM_DATA: BookingData = {
  serviceId: SERVICE_OPTIONS[0].id,
  vehicleId: VEHICLE_OPTIONS[0].id,
  pickup: "",
  destination: "",
  date: "",
  time: "",
  passengers: 2,
  luggage: 2,
  name: "",
  phone: "",
  note: "",
};

export default function BookingForm() {
  const { lang, t } = useLanguage();

  const [formData, setFormData] = useState<BookingData>(INITIAL_FORM_DATA);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"info" | "error">("info");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [submittedData, setSubmittedData] = useState<SubmittedBookingSummary | null>(null);

  const selectedService =
    SERVICE_OPTIONS.find((opt) => opt.id === formData.serviceId) ?? SERVICE_OPTIONS[0];
  const selectedVehicle =
    VEHICLE_OPTIONS.find((veh) => veh.id === formData.vehicleId) ?? VEHICLE_OPTIONS[0];

  const resolvedServiceLabel = lang === "th" ? selectedService.th : selectedService.en;
  const resolvedVehicleLabel = lang === "th" ? selectedVehicle.th : selectedVehicle.en;

  const showToast = (msg: string, type: "info" | "error" = "info") => {
    setToastType(type);
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const buildPayload = (): SubmittedBookingSummary => ({
    serviceType: resolvedServiceLabel,
    vehicle: resolvedVehicleLabel,
    pickup: formData.pickup.trim(),
    destination: formData.destination.trim(),
    date: formData.date,
    time: formData.time,
    passengers: formData.passengers,
    luggage: formData.luggage,
    name: formData.name.trim(),
    phone: formData.phone.trim(),
    note: formData.note.trim(),
  });

  const handleSubmitBooking = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!formData.name.trim() || !formData.phone.trim()) {
      showToast(
        lang === "th"
          ? "กรุณากรอกชื่อและเบอร์โทรศัพท์สำหรับติดต่อกลับครับ"
          : "Please enter your name and contact phone number.",
        "error"
      );
      return;
    }

    const payload = buildPayload();
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const result = await res.json().catch(() => ({ success: false, notificationSent: false }));
      if (res.ok && result.success && result.notificationSent !== false) {
        setSubmittedData(payload);
        setIsSuccessModalOpen(true);
        if (navigator.clipboard) {
          navigator.clipboard.writeText(generateMessageText()).catch(() => {});
        }
        // Reset form inputs after confirmed submission
        setFormData(INITIAL_FORM_DATA);
      } else {
        showToast(
          lang === "th"
            ? "ระบบแจ้งเตือนขัดข้องชั่วคราว กรุณาลองใหม่ หรือกดปุ่มทัก WhatsApp / LINE ด้านล่างได้เลยครับ"
            : "Notification failed temporarily. Please try again or tap WhatsApp / LINE below.",
          "error"
        );
      }
    } catch (err) {
      console.error("Booking submit error:", err);
      showToast(
        lang === "th"
          ? "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้ กรุณากดปุ่มทัก WhatsApp / LINE ด้านล่างแทนครับ"
          : "Could not reach server. Please tap WhatsApp / LINE below to send your details.",
        "error"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const generateMessageText = () => {
    if (lang === "th") {
      return (
        `สวัสดีครับ สนใจจองรถ SURI VIP\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `• บริการ: ${resolvedServiceLabel}\n` +
        `• รถ: ${resolvedVehicleLabel}\n` +
        `• จุดรับ: ${formData.pickup || "ยังไม่ระบุ"}\n` +
        `• จุดส่ง: ${formData.destination || "ยังไม่ระบุ"}\n` +
        `• วันที่: ${formData.date || "ยังไม่ระบุ"}\n` +
        `• เวลา: ${formData.time || "ยังไม่ระบุ"}\n` +
        `• ผู้โดยสาร: ${formData.passengers} ท่าน | สัมภาระ: ${formData.luggage} ใบ\n` +
        `• ผู้ติดต่อ: ${formData.name || "ยังไม่ระบุ"}\n` +
        `• เบอร์โทร: ${formData.phone || "ยังไม่ระบุ"}\n` +
        (formData.note ? `• หมายเหตุ/เที่ยวบิน: ${formData.note}\n` : "") +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `รบกวนตรวจสอบคิวและประเมินราคาให้ด้วยครับ ขอบคุณครับ`
      );
    } else {
      return (
        `Hello SURI VIP, I would like to book a private VIP transfer:\n` +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `• Service: ${resolvedServiceLabel}\n` +
        `• Vehicle: ${resolvedVehicleLabel}\n` +
        `• Pick-up: ${formData.pickup || "Not specified"}\n` +
        `• Drop-off: ${formData.destination || "Not specified"}\n` +
        `• Date: ${formData.date || "Not specified"}\n` +
        `• Time: ${formData.time || "Not specified"}\n` +
        `• Passengers: ${formData.passengers} Guests | Luggage: ${formData.luggage} Bags\n` +
        `• Contact Name: ${formData.name || "Not specified"}\n` +
        `• Phone/WhatsApp: ${formData.phone || "Not specified"}\n` +
        (formData.note ? `• Flight No. / Note: ${formData.note}\n` : "") +
        `━━━━━━━━━━━━━━━━━━━━\n` +
        `Please confirm availability and price quote. Thank you!`
      );
    }
  };

  const handleSendToLine = () => {
    const text = generateMessageText();
    const encoded = encodeURIComponent(text);

    // Copy to clipboard as reliable backup
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    showToast(
      lang === "th"
        ? "กำลังเปิดแอป LINE พร้อมพิมพ์ข้อความจองให้ทันที..."
        : "Opening LINE with your booking details ready to send..."
    );

    // Open LINE official share scheme with pre-filled text
    const lineSendUrl = `https://line.me/R/msg/text/?${encoded}`;
    setTimeout(() => {
      window.open(lineSendUrl, "_blank", "noopener,noreferrer");
    }, 300);
  };

  const handleSendToWhatsApp = () => {
    const text = generateMessageText();
    const encoded = encodeURIComponent(text);

    // Copy to clipboard as reliable backup
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }

    showToast(
      lang === "th"
        ? "กำลังเปิดแอป WhatsApp พร้อมพิมพ์ข้อความจองให้ทันที..."
        : "Opening WhatsApp with your booking details ready to send..."
    );

    const waUrl = `https://wa.me/66649696962?text=${encoded}`;
    setTimeout(() => {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }, 300);
  };

  return (
    <section id="booking" className="relative bg-background px-5 py-16 sm:px-6 sm:py-24 lg:px-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-gold/50 to-transparent"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(212,175,55,0.06),transparent_60%)]"
      />

      <div className="relative mx-auto max-w-4xl">
        <Reveal className="text-center">
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-gold sm:text-sm sm:tracking-[0.4em]">
            {t("จองรถสะดวกรวดเร็ว", "Easy Online Reservation")}
          </p>
          <h2 className="mt-4 font-display text-4xl font-semibold tracking-wide sm:text-6xl">
            <span className="text-gold-gradient">{t("จองบริการรถ VIP", "Book Your Ride")}</span>
          </h2>
          <div className="mx-auto mt-6 flex items-center justify-center gap-4">
            <span className="h-px w-12 bg-gold/60" />
            <span className="text-gold">◆</span>
            <span className="h-px w-12 bg-gold/60" />
          </div>
          <p className="mx-auto mt-6 max-w-2xl text-foreground/70 text-sm sm:text-base">
            {t(
              "กรอกข้อมูลการเดินทางเบื้องต้น ระบบจะสรุปข้อมูลและส่งต่อไปยังแอดมินทาง LINE หรือ WhatsApp ทันที",
              "Enter your trip details below. Our system will format and send your request directly to our team via LINE or WhatsApp."
            )}
          </p>
        </Reveal>

        <Reveal delay={150} className="mt-10 sm:mt-14">
          <form
            onSubmit={handleSubmitBooking}
            className="rounded-3xl border border-gold/30 bg-white/[0.02] p-4 sm:p-8 backdrop-blur-sm shadow-2xl shadow-black/60 overflow-hidden w-full max-w-full"
          >
            <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 min-w-0">
              {/* Service Type */}
              <div className="sm:col-span-2 min-w-0">
                <label
                  htmlFor="booking-service"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  1. {t("เลือกประเภทบริการ", "Service Type")}
                </label>
                <select
                  id="booking-service"
                  name="serviceType"
                  value={formData.serviceId}
                  onChange={(e) => setFormData({ ...formData, serviceId: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                >
                  {SERVICE_OPTIONS.map((opt) => {
                    const label = lang === "th" ? opt.th : opt.en;
                    return (
                      <option key={opt.id} value={opt.id} className="bg-neutral-900 text-foreground">
                        {label}
                      </option>
                    );
                  })}
                </select>
              </div>

              {/* Vehicle Selection */}
              <div className="sm:col-span-2 min-w-0">
                <span
                  id="booking-vehicle-label"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  2. {t("เลือกรถที่ต้องการ", "Vehicle Selection")}
                </span>
                <div
                  role="group"
                  aria-labelledby="booking-vehicle-label"
                  className="grid gap-2.5 sm:grid-cols-3"
                >
                  {VEHICLE_OPTIONS.map((veh) => {
                    const label = lang === "th" ? veh.th : veh.en;
                    const isSelected = formData.vehicleId === veh.id;
                    return (
                      <button
                        key={veh.id}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => setFormData({ ...formData, vehicleId: veh.id })}
                        className={`flex items-center justify-between rounded-xl border p-3.5 text-left text-xs transition duration-200 ${
                          isSelected
                            ? "border-gold bg-gold/15 text-gold-light font-semibold shadow-sm"
                            : "border-gold/25 bg-black/40 text-foreground/75 hover:border-gold/50"
                        }`}
                      >
                        <span>{label}</span>
                        {isSelected && <span className="text-gold" aria-hidden="true">✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Pickup Location */}
              <div className="min-w-0">
                <label
                  htmlFor="booking-pickup"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  3. {t("จุดรับ", "Pick-up Location")}
                </label>
                <input
                  id="booking-pickup"
                  name="pickup"
                  type="text"
                  placeholder={t("เช่น สนามบินสุวรรณภูมิ / โรงแรม...", "e.g. Suvarnabhumi Airport / Hotel name...")}
                  value={formData.pickup}
                  onChange={(e) => setFormData({ ...formData, pickup: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              {/* Destination */}
              <div className="min-w-0">
                <label
                  htmlFor="booking-destination"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  4. {t("จุดหมายปลายทาง", "Destination")}
                </label>
                <input
                  id="booking-destination"
                  name="destination"
                  type="text"
                  placeholder={t("เช่น พัทยา / หัวหิน / โรงแรม...", "e.g. Pattaya / Hua Hin / Hotel name...")}
                  value={formData.destination}
                  onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              {/* 5. Date (iOS Safari Overflow Protected) */}
              <div className="min-w-0 w-full">
                <label
                  htmlFor="booking-date"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  5. {t("วันที่เดินทาง", "Date")}
                </label>
                <div className="relative w-full min-w-0 overflow-hidden rounded-xl border border-gold/30 bg-black/60 transition-colors focus-within:border-gold focus-within:ring-1 focus-within:ring-gold">
                  <input
                    id="booking-date"
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="block w-full min-w-0 max-w-full appearance-none border-0 bg-transparent px-3.5 py-3 text-sm text-foreground focus:outline-none [color-scheme:dark] box-border"
                  />
                </div>
              </div>

              {/* 6. Time (iOS Safari Overflow Protected) */}
              <div className="min-w-0 w-full">
                <label
                  htmlFor="booking-time"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  6. {t("เวลาที่ต้องการให้รับ", "Pick-up Time")}
                </label>
                <div className="relative w-full min-w-0 overflow-hidden rounded-xl border border-gold/30 bg-black/60 transition-colors focus-within:border-gold focus-within:ring-1 focus-within:ring-gold">
                  <input
                    id="booking-time"
                    name="time"
                    type="time"
                    value={formData.time}
                    onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                    className="block w-full min-w-0 max-w-full appearance-none border-0 bg-transparent px-3.5 py-3 text-sm text-foreground focus:outline-none [color-scheme:dark] box-border"
                  />
                </div>
              </div>

              {/* Passengers & Luggage */}
              <div className="min-w-0">
                <span
                  id="booking-passengers-label"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  7. {t("จำนวนผู้โดยสาร", "Passengers")}
                </span>
                <div
                  role="group"
                  aria-labelledby="booking-passengers-label"
                  className="flex items-center rounded-xl border border-gold/30 bg-black/60 p-1 min-w-0"
                >
                  <button
                    type="button"
                    aria-label={t("ลดจำนวนผู้โดยสาร", "Decrease passengers")}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        passengers: Math.max(1, formData.passengers - 1),
                      })
                    }
                    className="flex h-9 w-10 items-center justify-center rounded-lg text-lg font-bold text-gold hover:bg-gold/10"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-display text-lg font-semibold text-gold-light">
                    {formData.passengers} {t("ท่าน", "Guests")}
                  </span>
                  <button
                    type="button"
                    aria-label={t("เพิ่มจำนวนผู้โดยสาร", "Increase passengers")}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        passengers: Math.min(10, formData.passengers + 1),
                      })
                    }
                    className="flex h-9 w-10 items-center justify-center rounded-lg text-lg font-bold text-gold hover:bg-gold/10"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="min-w-0">
                <span
                  id="booking-luggage-label"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  8. {t("จำนวนสัมภาระ/กระเป๋า", "Luggage")}
                </span>
                <div
                  role="group"
                  aria-labelledby="booking-luggage-label"
                  className="flex items-center rounded-xl border border-gold/30 bg-black/60 p-1 min-w-0"
                >
                  <button
                    type="button"
                    aria-label={t("ลดจำนวนสัมภาระ", "Decrease luggage")}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        luggage: Math.max(0, formData.luggage - 1),
                      })
                    }
                    className="flex h-9 w-10 items-center justify-center rounded-lg text-lg font-bold text-gold hover:bg-gold/10"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-display text-lg font-semibold text-gold-light">
                    {formData.luggage} {t("ใบ", "Bags")}
                  </span>
                  <button
                    type="button"
                    aria-label={t("เพิ่มจำนวนสัมภาระ", "Increase luggage")}
                    onClick={() =>
                      setFormData({
                        ...formData,
                        luggage: Math.min(10, formData.luggage + 1),
                      })
                    }
                    className="flex h-9 w-10 items-center justify-center rounded-lg text-lg font-bold text-gold hover:bg-gold/10"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Name */}
              <div className="min-w-0">
                <label
                  htmlFor="booking-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  9. {t("ชื่อผู้ติดต่อ", "Contact Name")}
                </label>
                <input
                  id="booking-name"
                  name="name"
                  type="text"
                  autoComplete="name"
                  placeholder={t("เช่น คุณสมชาย", "e.g. John Smith")}
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              {/* Phone */}
              <div className="min-w-0">
                <label
                  htmlFor="booking-phone"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  10. {t("เบอร์โทรศัพท์ / WhatsApp", "Phone / WhatsApp")}
                </label>
                <input
                  id="booking-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  placeholder={t("เช่น 081-234-5678", "+66 ... / your country code")}
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold"
                />
              </div>

              {/* Note */}
              <div className="sm:col-span-2 min-w-0">
                <label
                  htmlFor="booking-note"
                  className="block text-xs font-semibold uppercase tracking-wider text-gold-light mb-2"
                >
                  11. {t("หมายเหตุเพิ่มเติม / เที่ยวบิน", "Flight No. / Special Requests")}
                </label>
                <textarea
                  id="booking-note"
                  name="note"
                  rows={2}
                  placeholder={t("เช่น เที่ยวบิน TG640 ถึงเวลา 13:30 น. ต้องการเก้าอี้เด็ก ฯลฯ", "e.g. Flight TG640 arrives 13:30, child car seat requested...")}
                  value={formData.note}
                  onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                  className="w-full min-w-0 rounded-xl border border-gold/30 bg-black/60 px-4 py-3 text-sm text-foreground placeholder:text-foreground/30 focus:border-gold focus:outline-none focus:ring-1 focus:ring-gold resize-none"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="mt-8 pt-6 border-t border-gold/20 flex flex-col gap-3">
              {/* Primary: Confirm Booking (Sends automatic notification to Admin's LINE) */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="bg-gold-gradient group relative flex h-14 w-full flex-col items-center justify-center rounded-2xl px-4 shadow-xl shadow-gold/20 transition hover:brightness-110 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2 text-black font-bold text-sm sm:text-base">
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    <span>{t("กำลังส่งข้อมูลไปยังแอดมิน...", "Sending to Admin...")}</span>
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-2 text-black font-bold text-sm sm:text-base uppercase tracking-wider leading-none">
                      <span className="text-base sm:text-lg">✓</span>
                      <span>{t("ยืนยันการจองรถ VIP", "Confirm VIP Booking")}</span>
                    </div>
                    <span className="mt-1 text-[10px] sm:text-[11px] font-medium text-black/75 leading-none">
                      {t("⚡ แจ้งเตือนเข้า LINE แอดมินทันที", "⚡ Instant notification to admin LINE")}
                    </span>
                  </>
                )}
              </button>

              {/* Secondary Options: Direct Chat via WhatsApp or LINE (Clean 2-Column Grid on Mobile) */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleSendToWhatsApp}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/10 px-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/20 active:scale-95"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current shrink-0" aria-hidden>
                    <path d="M12 2C6.48 2 2 6.48 2 12c0 1.94.55 3.75 1.5 5.29L2.36 21.2a1 1 0 0 0 1.25 1.25l3.91-1.14A9.95 9.95 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2Zm4.83 13.92c-.22.62-1.28 1.18-1.78 1.23-.46.05-.98.07-3.17-.79-2.31-.91-3.8-3.23-3.92-3.39-.12-.16-.94-1.25-.94-2.38 0-1.13.59-1.68.8-1.92.21-.24.46-.3.61-.3.15 0 .31 0 .45.01.14.01.33-.05.51.39.2.48.67 1.63.73 1.75.06.12.1.26.02.42-.08.16-.12.26-.24.4-.12.14-.25.31-.36.42-.12.12-.24.25-.1.49.14.24.62 1.02 1.33 1.65.91.81 1.68 1.06 1.92 1.18.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.24.32-.2.53-.12.21.08 1.33.63 1.56.74.23.11.38.17.44.27.06.1.06.58-.16 1.2Z" />
                  </svg>
                  <span className="truncate">{t("ทัก WhatsApp", "WhatsApp")}</span>
                </button>

                <button
                  type="button"
                  onClick={handleSendToLine}
                  className="flex h-11 items-center justify-center gap-1.5 rounded-xl border border-gold/40 bg-gold/5 px-2 text-xs font-semibold text-gold transition hover:bg-gold/15 active:scale-95"
                >
                  <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current shrink-0" aria-hidden>
                    <path d="M21 11.5C21 7.4 16.97 4 12 4S3 7.4 3 11.5c0 3.7 3.2 6.7 7.5 7.4.3.1.7.2.8.5.1.3 0 .7 0 1l-.1.7c0 .2-.2.9.8.5s5.4-3.2 7.4-5.5c1.4-1.5 2.1-3 2.1-4.6Z" />
                  </svg>
                  <span className="truncate">{t("ทัก LINE", "LINE Chat")}</span>
                </button>
              </div>

              <p className="mt-1 text-center text-xs text-foreground/50">
                {t(
                  "* เจ้าหน้าที่จะตรวจสอบคิวรถและติดต่อกลับเพื่อยืนยันราคาโดยเร็วที่สุดครับ",
                  "* Our dispatch team will review vehicle availability and contact you shortly."
                )}
              </p>
            </div>
          </form>
        </Reveal>
      </div>

      {/* Luxury Booking Success Modal */}
      {isSuccessModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-gold/40 bg-[#111114] p-6 sm:p-8 shadow-2xl shadow-gold/20 text-center">
            {/* Glow effect */}
            <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 h-48 w-48 rounded-full bg-gold/20 blur-3xl" />

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-gold bg-gold/10 text-3xl text-gold shadow-lg shadow-gold/20">
              ✓
            </div>

            <h3 className="mt-5 font-display text-2xl sm:text-3xl font-semibold text-gold-light">
              {t("คำขอจองส่งถึงแอดมินเรียบร้อยแล้ว!", "Booking Request Sent to Admin!")}
            </h3>

            <p className="mt-3 text-xs sm:text-sm text-foreground/75 leading-relaxed">
              {t(
                "ข้อมูลการจองของคุณถูกส่งตรงไปยังแอดมินทาง LINE เรียบร้อยแล้ว เจ้าหน้าที่จะตรวจสอบคิวรถและติดต่อกลับเพื่อยืนยันโดยเร็วที่สุดครับ",
                "Your booking details have been dispatched to our admin team via LINE. We will review vehicle availability and contact you shortly."
              )}
            </p>

            {/* Summary preview */}
            {submittedData && (
              <div className="mt-5 rounded-2xl border border-gold/20 bg-black/50 p-4 text-left text-xs space-y-1.5 text-foreground/80">
                <div className="flex justify-between border-b border-gold/10 pb-1.5">
                  <span className="text-foreground/50">{t("บริการ / รุ่นรถ", "Service / Vehicle")}:</span>
                  <span className="font-semibold text-gold-light">{submittedData.vehicle}</span>
                </div>
                <div className="flex justify-between border-b border-gold/10 pb-1.5">
                  <span className="text-foreground/50">{t("วัน-เวลานัดหมาย", "Date & Time")}:</span>
                  <span className="text-foreground">{submittedData.date} ({submittedData.time || "-"})</span>
                </div>
                <div className="flex justify-between border-b border-gold/10 pb-1.5">
                  <span className="text-foreground/50">{t("จุดรับ-จุดส่ง", "Route")}:</span>
                  <span className="text-foreground text-right max-w-[200px] truncate">{submittedData.pickup} ➔ {submittedData.destination}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-foreground/50">{t("ผู้ติดต่อ", "Contact")}:</span>
                  <span className="font-semibold text-gold">{submittedData.name} ({submittedData.phone})</span>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-col gap-2.5">
              <a
                href="tel:+66649696962"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-full bg-gold-gradient text-xs sm:text-sm font-bold uppercase tracking-wider text-black shadow-lg shadow-gold/20 transition hover:brightness-110 active:scale-95"
              >
                📞 {t("โทรติดต่อแอดมินทันที (064-969-6962)", "Call Admin Directly (064-969-6962)")}
              </a>

              <button
                type="button"
                onClick={() => setIsSuccessModalOpen(false)}
                className="flex h-11 w-full items-center justify-center rounded-full border border-gold/30 bg-white/[0.03] text-xs font-semibold text-foreground/70 transition hover:bg-white/[0.08] hover:text-white active:scale-95"
              >
                {t("ปิดหน้าต่าง", "Close Window")}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role={toastType === "error" ? "alert" : "status"}
          className={`fixed bottom-24 left-1/2 z-50 w-max max-w-[92vw] -translate-x-1/2 rounded-2xl border bg-black/95 px-5 py-3 text-center text-xs font-semibold shadow-2xl backdrop-blur ${
            toastType === "error"
              ? "border-red-500/70 text-red-200"
              : "border-gold/60 text-gold-light"
          }`}
        >
          {toastType === "error" ? "⚠ " : "✓ "}
          {toastMessage}
        </div>
      )}
    </section>
  );
}
