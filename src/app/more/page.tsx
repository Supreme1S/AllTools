import type { Metadata } from "next";
import { MoreClient } from "./MoreClient";
import { getAllServices } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  alternates: { canonical: "/more" },
  title: "Ещё — битва проектов, чекер аирдропов, калькулятор и новости",
  description:
    "Турнир проектов, история раздач по EVM-кошелькам, калькулятор трейдера и лента криптоновостей.",
};

export default async function MorePage() {
  const tools = await getAllServices();
  return <MoreClient tools={tools} />;
}
