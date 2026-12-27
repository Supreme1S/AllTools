import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getGuideBySlug, getAllGuides } from "@/lib/mock-data";
import { GuideDetailClient } from "./GuideDetailClient";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return getAllGuides().filter((g) => g.published).map((g) => ({ slug: g.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide?.published) return { title: "Гайд не найден" };
  return {
    alternates: { canonical: `/guides/${guide.slug}` },
    title: guide.title,
    description: guide.excerpt,
  };
}

export default async function GuideDetailPage({ params }: Props) {
  const { slug } = await params;
  const guide = getGuideBySlug(slug);
  if (!guide?.published) notFound();

  return <GuideDetailClient guide={guide} />;
}
