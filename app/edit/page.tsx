import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Archivo } from "next/font/google";
import Editor from "./Editor";

const archivo = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--f-sign" });

export const metadata: Metadata = { title: "Edit the Birthday Line", robots: { index: false } };

// Local editing only. The deployed site has no editor and no write API.
export default function EditPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return (
    <div className={archivo.variable}>
      <Editor />
    </div>
  );
}
