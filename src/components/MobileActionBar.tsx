"use client";

import { useLanguage } from "@/context/LanguageContext";

/** Sticky quick-contact bar — mobile only, where most customers browse. */
export default function MobileActionBar() {
  const { lang, t } = useLanguage();
  const isEn = lang === "en";

  const actions = [
    {
      label: t("โทร", "Call"),
      href: "tel:+66649696962",
      external: false,
      icon: (
        <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
      ),
    },
    {
      label: isEn ? "WhatsApp" : "LINE",
      href: isEn ? "https://wa.me/66649696962" : "https://line.me/ti/p/~kawjung27",
      external: true,
      icon: isEn ? (
        <path d="M12 2C6.48 2 2 6.48 2 12c0 1.94.55 3.75 1.5 5.29L2.36 21.2a1 1 0 0 0 1.25 1.25l3.91-1.14A9.95 9.95 0 0 0 12 22c5.52 0 10-4.48 10-10S17.52 2 12 2Zm4.83 13.92c-.22.62-1.28 1.18-1.78 1.23-.46.05-.98.07-3.17-.79-2.31-.91-3.8-3.23-3.92-3.39-.12-.16-.94-1.25-.94-2.38 0-1.13.59-1.68.8-1.92.21-.24.46-.3.61-.3.15 0 .31 0 .45.01.14.01.33-.05.51.39.2.48.67 1.63.73 1.75.06.12.1.26.02.42-.08.16-.12.26-.24.4-.12.14-.25.31-.36.42-.12.12-.24.25-.1.49.14.24.62 1.02 1.33 1.65.91.81 1.68 1.06 1.92 1.18.24.12.38.1.52-.06.14-.16.6-.7.76-.94.16-.24.32-.2.53-.12.21.08 1.33.63 1.56.74.23.11.38.17.44.27.06.1.06.58-.16 1.2Z" />
      ) : (
        <path d="M21 11.5C21 7.4 16.97 4 12 4S3 7.4 3 11.5c0 3.7 3.2 6.7 7.5 7.4.3.1.7.2.8.5.1.3 0 .7 0 1l-.1.7c0 .2-.2.9.8.5s5.4-3.2 7.4-5.5c1.4-1.5 2.1-3 2.1-4.6Z" />
      ),
    },
  ];

  return (
    <nav
      aria-label={t("ติดต่อด่วน", "Quick Contact")}
      className="fixed inset-x-0 bottom-0 z-50 border-t border-gold/30 bg-background/90 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
    >
      <ul className="mx-auto flex max-w-md items-center gap-2 px-3 py-2.5">
        {actions.map((a) => (
          <li key={a.label} className="flex-1">
            <a
              href={a.href}
              {...(a.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex h-12 items-center justify-center gap-2 rounded-full border border-gold/50 text-sm font-semibold text-gold transition active:scale-95 active:bg-gold/10"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-5 w-5"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                {a.icon}
              </svg>
              {a.label}
            </a>
          </li>
        ))}
        <li className="flex-[1.3]">
          <a
            href="#booking"
            className="bg-gold-gradient flex h-12 items-center justify-center rounded-full text-sm font-bold uppercase tracking-wider text-black shadow-lg shadow-gold/20 transition active:scale-95"
          >
            {t("จองเลย", "Book Now")}
          </a>
        </li>
      </ul>
    </nav>
  );
}

