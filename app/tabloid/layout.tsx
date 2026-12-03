import { prototypeGate } from "@/components/prototypeGate";
import type { Metadata } from "next";
import { Anton, UnifrakturMaguntia, Source_Serif_4 } from "next/font/google";

const anton = Anton({ weight: "400", subsets: ["latin"], variable: "--f-head" });
const fraktur = UnifrakturMaguntia({ weight: "400", subsets: ["latin"], variable: "--f-mast" });
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], style: ["normal", "italic"], variable: "--f-body" });

export const metadata: Metadata = { title: "The Daily Anusha, Late City Final" };

export default function Layout({ children }: { children: React.ReactNode }) {
  prototypeGate();
  return <div className={`${anton.variable} ${fraktur.variable} ${serif.variable}`}>{children}</div>;
}
