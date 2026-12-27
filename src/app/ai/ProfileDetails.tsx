import { ArrowUpRight } from "lucide-react";
import { AI_SELECTOR_CHECKED, type AiProfile } from "@/lib/ai/selector";
import styles from "./ai-directory.module.css";

export function ProfileDetails({ profile }: { profile: AiProfile }) {
  return <>
    <dl className={styles.profileDetails}>
      <div><dt>Что умеет / модели</dt><dd>{profile.models}</dd></div>
      <div><dt>Тариф для пользователя</dt><dd>{profile.plan}</dd></div>
      <div><dt>API и кредиты</dt><dd>{profile.api}</dd></div>
      <div><dt>Страны и аккаунты</dt><dd>{profile.region}</dd></div>
    </dl>
    <div className={styles.sources}>
      <span>Проверено <time dateTime={AI_SELECTOR_CHECKED}>27 декабря 2026</time></span>
      {profile.sources.map(({ label, href }) => <a key={href} href={href} target="_blank" rel="noopener noreferrer">{label} <ArrowUpRight size={13} aria-hidden /></a>)}
    </div>
  </>;
}
