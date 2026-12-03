import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Noto_Sans_Thai } from "next/font/google";
import MobileActionBar from "@/components/MobileActionBar";
import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/context/LanguageContext";
import "./globals.css";

const displaySerif = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const sansThai = Noto_Sans_Thai({
  variable: "--font-sans-th",
  subsets: ["thai", "latin"],
});

export const viewport: Viewport = {
  themeColor: "#0b0b0c",
  viewportFit: "cover",
};

const SITE_URL = "https://suri-vip.com";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "SURI VIP | Private Transfer & VIP Chauffeur Service Thailand",
    template: "%s | SURI VIP",
  },
  description:
    "SURI VIP — บริการรถเช่าพร้อมคนขับระดับพรีเมียม รับ-ส่งสนามบินสุวรรณภูมิ ดอนเมือง เหมารถส่วนตัว และทัวร์วันเดียวทั่วไทยตลอด 24 ชม. Premium airport transfer & private chauffeur service across Thailand.",
  keywords: [
    "SURI VIP",
    "รถเช่าพร้อมคนขับ",
    "รับส่งสนามบินสุวรรณภูมิ",
    "รับส่งสนามบินดอนเมือง",
    "เหมารถตู้ VIP",
    "รถตู้พร้อมคนขับ",
    "ทัวร์วันเดียวส่วนตัว",
    "Bangkok airport transfer",
    "Thailand private chauffeur",
    "VIP van rental Thailand",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.png",
  },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "SURI VIP",
    title: "SURI VIP | Private Transfer & VIP Chauffeur Service Thailand",
    description:
      "บริการรถเช่าพร้อมคนขับระดับ VIP รับ-ส่งสนามบิน เหมารถส่วนตัว และทัวร์วันเดียวทั่วไทยตลอด 24 ชั่วโมง",
    locale: "th_TH",
    alternateLocale: ["en_US"],
    images: [
      {
        url: "/images/hero-car.jpg",
        width: 1200,
        height: 896,
        alt: "SURI VIP Private Transfer & Executive Chauffeur Service Thailand",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SURI VIP | Private Transfer & VIP Chauffeur Service Thailand",
    description:
      "บริการรถเช่าพร้อมคนขับระดับ VIP รับ-ส่งสนามบิน เหมารถส่วนตัว และทัวร์วันเดียวทั่วไทยตลอด 24 ชั่วโมง",
    images: ["/images/hero-car.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

const structuredData = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: "SURI VIP Private Transfer & Tour Service",
  alternateName: "SURI VIP",
  url: SITE_URL,
  image: `${SITE_URL}/images/hero-car.jpg`,
  logo: `${SITE_URL}/icon-512.png`,
  telephone: "+66-64-969-6962",
  email: "kawjung27@gmail.com",
  description:
    "Premium executive chauffeur, airport transfer, private charter, and one-day tour service across Thailand 24/7.",
  areaServed: {
    "@type": "Country",
    name: "Thailand",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      opens: "00:00",
      closes: "23:59",
    },
  ],
  sameAs: ["https://line.me/ti/p/~kawjung27", "https://wa.me/66649696962"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${displaySerif.variable} ${sansThai.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col pb-[calc(4.5rem+env(safe-area-inset-bottom))] md:pb-0">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <LanguageProvider>
          <Navbar />
          {children}
          <MobileActionBar />
        </LanguageProvider>
      </body>
    </html>
  );
}
