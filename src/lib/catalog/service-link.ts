import { lookupReferralUrl } from "@/lib/catalog/referral-lookup";
import type { Service } from "@/types";

export function getServiceLink(service: Service, fallback: string | null = null) {
  const special = Boolean(service.editorial_status || service.editorial_link_label);
  const referral = special ? null : lookupReferralUrl(service.domain) ?? service.referral_url;
  const href = special ? service.outbound_url || service.website_url : referral ?? (service.outbound_url || service.website_url || fallback);
  if (!href || !/^https?:\/\//i.test(href)) return null;
  const sponsored = href === referral;
  return {
    href,
    label: sponsored ? "Партнёрская ссылка" : service.editorial_link_label ?? "Открыть платформу",
    rel: sponsored ? "sponsored noopener noreferrer" : "noopener noreferrer",
  };
}

export const SERVICE_STATUS = {
  archive: "Архив",
  unverified: "Рабочий адрес не подтверждён",
  winddown: "Завершение работы",
} as const;
