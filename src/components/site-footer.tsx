import { For } from "solid-js";
import { profile } from "~/lib/profile";
import styles from "./site-footer.module.css";

export function SiteFooter() {
  return (
    <footer class={styles.footer}>
      <div class={styles.inner}>
        <p class={styles.name}>{profile.name}</p>
        <a href={`mailto:${profile.email}`} class={styles.email}>
          {profile.email}
        </a>
        <p class={styles.links}>
          <For each={profile.links}>
            {(link) => (
              <a href={link.href} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            )}
          </For>
        </p>
        <p class={styles.note}>
          제품 화면은 원본 코드를 데모 데이터로 실행하거나 공개 화면에서 캡처했습니다. © {new Date().getFullYear()}{" "}
          {profile.englishName}
        </p>
      </div>
    </footer>
  );
}
