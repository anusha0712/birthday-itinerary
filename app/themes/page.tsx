import { prototypeGate } from "@/components/prototypeGate";
import Link from "next/link";
import { Anton, Shrikhand, Archivo, Bodoni_Moda } from "next/font/google";
import s from "./chooser.module.css";

const anton = Anton({ weight: "400", subsets: ["latin"] });
const shrikhand = Shrikhand({ weight: "400", subsets: ["latin"] });
const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], weight: "variable" });
const bodoni = Bodoni_Moda({ subsets: ["latin"], style: ["italic"], axes: ["opsz"] });

const THEMES = [
  { href: "/tabloid", n: "01", name: "The Daily Anusha", note: "NYC tabloid, halftone front page, red ink", cls: s.tabloid, font: anton.className },
  { href: "/matchbook", n: "02", name: "Matchbook", note: "Bar ephemera: photo strip, coasters, napkins", cls: s.matchbook, font: shrikhand.className },
  { href: "/subway", n: "03", name: "The Birthday Line", note: "Transit signage, every stop a station", cls: s.subway, font: archivo.className },
  { href: "/programme", n: "04", name: "The Programme", note: "A birthday in two acts, with a cast list", cls: s.programme, font: bodoni.className },
];

export default function Chooser() {
  prototypeGate();
  return (
    <main className={s.root}>
      <header className={s.head}>
        <p>Four drafts, one weekend.</p>
        <p>Pick the one that feels like you.</p>
      </header>
      <ol className={s.list}>
        {THEMES.map((t) => (
          <li key={t.href}>
            <Link href={t.href} className={`${s.row} ${t.cls}`}>
              <span className={s.n}>{t.n}</span>
              <span className={`${s.name} ${t.font}`}>{t.name}</span>
              <span className={s.note}>{t.note}</span>
            </Link>
          </li>
        ))}
      </ol>
    </main>
  );
}
