import type { Metadata, Viewport } from "next";
import { Luckiest_Guy, Noto_Sans_SC, Press_Start_2P } from "next/font/google";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const display = Luckiest_Guy({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
});

const pixel = Press_Start_2P({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
});

const body = Noto_Sans_SC({
  weight: ["400", "500", "700"],
  subsets: ["latin"],
  variable: "--font-body",
});

export const metadata: Metadata = {
  title: {
    default: "小丑牌 Wiki",
    template: "%s · 小丑牌 Wiki",
  },
  description:
    "中文 Balatro（小丑牌）图鉴与通关技巧：小丑、塔罗、星球、幻灵、优惠券、盲注等完整资料。",
  appleWebApp: {
    capable: true,
    title: "小丑牌 Wiki",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1a0508",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      className={`${display.variable} ${pixel.variable} ${body.variable} h-full`}
    >
      <body className="flex min-h-full flex-col antialiased">
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
