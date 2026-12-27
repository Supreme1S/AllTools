import type { Metadata } from "next";
import { MoreClient } from "./MoreClient";
import { getDirectoryServices } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  alternates: { canonical: "/more" },
  title: "Ещё — история аирдропов, турнир, калькулятор и новости",
  description:
    "История раздач по публичным EVM-адресам, турнир проектов, калькулятор трейдера и криптоновости.",
};

export default async function MorePage() {
  const tools = await getDirectoryServices();
  return <MoreClient tools={tools} />;
}
