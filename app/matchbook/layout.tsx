import { prototypeGate } from "@/components/prototypeGate";
import type { Metadata } from "next";
import { Shrikhand, Instrument_Serif, Courier_Prime } from "next/font/google";

const display = Shrikhand({ weight: "400", subsets: ["latin"], variable: "--f-disp" });
const serif = Instrument_Serif({ weight: "400", style: ["normal", "italic"], subsets: ["latin"], variable: "--f-body" });
const mono = Courier_Prime({ weight: ["400", "700"], subsets: ["latin"], variable: "--f-mono" });

export const metadata: Metadata = { title: "Anusha's birthday, a souvenir" };

export default function Layout({ children }: { children: React.ReactNode }) {
  prototypeGate();
  return <div className={`${display.variable} ${serif.variable} ${mono.variable}`}>{children}</div>;
}
