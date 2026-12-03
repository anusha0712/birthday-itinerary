import { prototypeGate } from "@/components/prototypeGate";
import type { Metadata } from "next";
import { Archivo } from "next/font/google";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  variable: "--f-sign",
});

export const metadata: Metadata = { title: "The Birthday Line, downtown service" };

export default function Layout({ children }: { children: React.ReactNode }) {
  prototypeGate();
  return <div className={archivo.variable}>{children}</div>;
}
