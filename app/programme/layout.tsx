import { prototypeGate } from "@/components/prototypeGate";
import type { Metadata } from "next";
import { Bodoni_Moda, Libre_Franklin } from "next/font/google";

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  axes: ["opsz"],
  style: ["normal", "italic"],
  variable: "--f-disp",
});
const franklin = Libre_Franklin({ subsets: ["latin"], variable: "--f-body" });

export const metadata: Metadata = { title: "Tonight: A Birthday in Two Acts" };

export default function Layout({ children }: { children: React.ReactNode }) {
  prototypeGate();
  return <div className={`${bodoni.variable} ${franklin.variable}`}>{children}</div>;
}
