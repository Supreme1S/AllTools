import type { Metadata } from "next";
import { MoreClient } from "./MoreClient";
import { getAllServices } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  alternates: { canonical: "/more" },
  title: "Ещё — история аирдропов, игры, калькулятор и новости",
  description:
    "История раздач по публичным EVM-адресам, игра «Криптодетектив», турнир проектов, калькулятор трейдера и криптоновости.",
};

export default async function MorePage() {
  const tools = await getAllServices();
  return <MoreClient tools={tools} />;
}
