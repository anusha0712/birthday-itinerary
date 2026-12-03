import { Archivo } from "next/font/google";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  style: ["normal", "italic"],
  variable: "--f-sign",
});

export default function Layout({ children }: { children: React.ReactNode }) {
  return <div className={archivo.variable}>{children}</div>;
}
