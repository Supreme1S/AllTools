import type { Metadata } from "next";
import { getAllServices } from "@/lib/catalog/queries";
import HomeClient from "./HomeClient";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const services = await getAllServices();
  return <HomeClient catalogCount={services.length} />;
}
