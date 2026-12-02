import type { Metadata } from "next";
import Image from "next/image";
import type { ReactNode } from "react";
import { homeBodyFont, landingFont } from "@/app/fonts";

export const metadata: Metadata = {
  title: "GDGoC PLM CMS",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <div className={`${homeBodyFont.variable} ${landingFont.variable} min-h-dvh bg-[#090817] font-(family-name:--font-home-body) text-foreground [color-scheme:dark] [--background:#0c0a1b] [--foreground:#f5f3fa] [--primary:#b6a1dc] [--primary-foreground:#151024] [--muted:#28223e] [--card:#161227] [--input:#655775] [--border:#40364e] [--destructive:#ffa8a8]`}>
      <header className="border-b border-border/85 bg-[#100d20]">
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-5 py-4 sm:px-8">
          <Image src="/brand/gdg-mark.svg" width={40} height={24} alt="" className="w-10 shrink-0" />
          <span className="font-(family-name:--font-landing) text-lg font-semibold tracking-tight">GDGoC PLM</span>
          <span className="border-l border-input pl-3 text-sm text-[#c9bddc]">Content studio</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-5 py-8 sm:px-8 sm:py-12">{children}</main>
    </div>
  );
}
