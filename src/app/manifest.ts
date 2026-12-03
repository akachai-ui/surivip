import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SURI VIP | Private Transfer & Tour Service",
    short_name: "SURI VIP",
    description:
      "บริการรถเช่าพร้อมคนขับระดับ VIP รับ-ส่งสนามบิน เหมารถส่วนตัว และทัวร์วันเดียวทั่วไทยตลอด 24 ชั่วโมง",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0b0c",
    theme_color: "#0b0b0c",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
