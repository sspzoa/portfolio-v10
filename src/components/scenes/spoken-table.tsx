import { createSignal, For, onCleanup } from "solid-js";
import styles from "./spoken-table.module.css";

const dishes = [
  { name: "계란말이", hour: 1 },
  { name: "시금치나물", hour: 3 },
  { name: "된장국", hour: 5 },
  { name: "흰쌀밥", hour: 7 },
  { name: "배추김치", hour: 11 },
];

function withTopicParticle(word: string): string {
  const hasFinalConsonant = (word.charCodeAt(word.length - 1) - 0xac00) % 28 > 0;
  return `${word}${hasFinalConsonant ? "은" : "는"}`;
}

function describe(dish: (typeof dishes)[number]): string {
  return `${withTopicParticle(dish.name)} ${dish.hour}시 방향에 있습니다.`;
}

export function SpokenTable() {
  const [spoken, setSpoken] = createSignal<string | null>(null);

  function speak(list: typeof dishes) {
    const synthesis = window.speechSynthesis;
    synthesis?.cancel();
    if (!synthesis) {
      setSpoken(list[0].name);
      return;
    }
    list.forEach((dish, index) => {
      const utterance = new SpeechSynthesisUtterance(describe(dish));
      utterance.lang = "ko-KR";
      utterance.voice = synthesis.getVoices().find((voice) => voice.lang.replace("_", "-") === "ko-KR") ?? null;
      utterance.onstart = () => setSpoken(dish.name);
      if (index === list.length - 1) utterance.onend = () => setSpoken(null);
      synthesis.speak(utterance);
    });
  }

  onCleanup(() => {
    if (typeof window !== "undefined") window.speechSynthesis?.cancel();
  });

  const caption = () => {
    const dish = dishes.find((item) => item.name === spoken());
    return dish ? describe(dish) : "반찬을 누르면 앱이 읽어 주던 문장이 들립니다.";
  };

  return (
    <div class={styles.demo}>
      <div class={styles.table}>
        <For each={dishes}>
          {(dish) => (
            <button
              type="button"
              class={styles.dish}
              data-on={spoken() === dish.name || undefined}
              style={{ "--angle": `${dish.hour * 30}deg` }}
              onClick={() => speak([dish])}>
              {dish.name}
              <span>
                {dish.hour}시<span class="visually-hidden"> 방향, 소리로 듣기</span>
              </span>
            </button>
          )}
        </For>
      </div>
      <p class={styles.caption} aria-live="polite">
        {caption()}
      </p>
      <button type="button" class={styles.all} onClick={() => speak(dishes)}>
        눈을 감고 전부 듣기
      </button>
    </div>
  );
}
