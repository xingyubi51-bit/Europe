import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "深夜档案局 · 万字悬疑恐怖实录精编",
  description:
    "精选世界未解悬案万字深度纪实：5–10秒冰点开场、层层抽丝剥茧、严守史实与法医档案边界。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen bg-[#08090c] text-[#e8e4dc] antialiased selection:bg-red-900/60 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
