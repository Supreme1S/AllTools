import type { Metadata } from "next";
import { MoreClient } from "./MoreClient";
import { getDirectoryServices } from "@/lib/catalog/queries";

export const metadata: Metadata = {
  alternates: { canonical: "/more" },
  title: "Ещё — турнир, калькулятор и новости",
  description:
    "Турнир проектов, калькулятор трейдера и криптоновости.",
};

export default async function MorePage() {
  const tools = await getDirectoryServices();
  return <MoreClient tools={tools} />;
}
