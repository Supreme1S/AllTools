import type { Metadata } from "next";
import { getAiServices } from "@/lib/ai/queries";
import { AiPageClient } from "./AiPageClient";

export const metadata: Metadata = {
  alternates: { canonical: "/ai" },
  title: "ИИ",
  description:
    "Нейросети и AI-сервисы: чаты, код, картинки, видео, голос — подобрано под задачи.",
};

export default async function AiPage() {
  const tools = await getAiServices();
  return <AiPageClient tools={tools} />;
}
