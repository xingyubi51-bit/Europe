import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "帝国乱纪 · 中世纪欧洲100件冷门离谱秘史选题库",
  description:
    "专为长视频创作者与历史讲书人打造的100个冷门中世纪欧洲及神圣罗马帝国奇葩领主、荒诞事件与30分钟视频扩写脚本工作台。",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-[#F6F1E7] text-[#1C1917] antialiased selection:bg-[#8B1E24]/15 selection:text-[#8B1E24]">
        {children}
      </body>
    </html>
  );
}
