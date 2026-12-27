import type { Metadata } from "next";
import { CryptoNews } from "@/components/more/CryptoNews";

export const metadata: Metadata = {
  alternates: { canonical: "/news" },
  title: "Новости",
  description:
    "Индустриальная хроника: релизы, листинги, апдейты, регуляторные сдвиги и значимые анонсы.",
};

export default function NewsPage() {
  return <div className="page-wrap"><CryptoNews /></div>;
}
