import { createSignal, onCleanup, onMount } from "solid-js";
import styles from "./payment-field.module.css";

const formatter = new Intl.NumberFormat("ko-KR");

function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function drawField(canvas: HTMLCanvasElement, total: number, highlighted: number) {
  const context = canvas.getContext("2d");
  if (!context) return;
  const ratio = Math.min(window.devicePixelRatio || 1, 3);
  const width = Math.floor(canvas.parentElement!.clientWidth * ratio);
  const targetHeight = window.innerHeight * 0.85 * ratio;
  const pitch = Math.max(2, Math.floor(Math.sqrt((width * targetHeight) / total)));
  const dot = Math.max(1, pitch - Math.max(1, Math.round(pitch / 3)));
  const columns = Math.floor(width / pitch);
  const rows = Math.ceil(total / columns);
  canvas.width = columns * pitch;
  canvas.height = rows * pitch;
  canvas.style.width = `${canvas.width / ratio}px`;

  const image = context.createImageData(canvas.width, canvas.height);
  const pixels = new Uint32Array(image.data.buffer);
  const random = createRandom(20240902);
  let remaining = highlighted;
  for (let index = 0; index < total; index++) {
    const chosen = random() * (total - index) < remaining;
    if (chosen) remaining--;
    const color = chosen ? 0xffffffff : 0x5c0d0c0c;
    const origin = Math.floor(index / columns) * pitch * canvas.width + (index % columns) * pitch;
    for (let y = 0; y < dot; y++) {
      pixels.fill(color, origin + y * canvas.width, origin + y * canvas.width + dot);
    }
  }
  context.putImageData(image, 0, 0);
}

export function PaymentField(props: { total: number; highlighted: number }) {
  let field!: HTMLDivElement;
  let canvas!: HTMLCanvasElement;
  const [count, setCount] = createSignal(props.total);

  onMount(() => {
    let frame = 0;
    let drawnWidth = 0;
    const still = matchMedia("(prefers-reduced-motion: reduce)");

    const update = () => {
      frame = 0;
      const box = canvas.getBoundingClientRect();
      const progress = still.matches ? 1 : Math.min(1, Math.max(0, (window.innerHeight * 0.94 - box.top) / box.height));
      field.style.setProperty("--filled", String(progress));
      setCount(Math.round(props.total * progress));
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };
    const redraw = () => {
      if (field.clientWidth === drawnWidth) return;
      drawnWidth = field.clientWidth;
      drawField(canvas, props.total, props.highlighted);
      schedule();
    };

    const resize = new ResizeObserver(redraw);
    const nearby = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) {
          window.removeEventListener("scroll", schedule);
          return;
        }
        redraw();
        resize.observe(field);
        window.addEventListener("scroll", schedule, { passive: true });
      },
      { rootMargin: "800px" },
    );
    nearby.observe(field);
    onCleanup(() => {
      cancelAnimationFrame(frame);
      nearby.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", schedule);
    });
  });

  return (
    <div ref={field} class={styles.field}>
      <div class={styles.legend}>
        <p class={styles.count} aria-hidden="true">
          {formatter.format(count())}
        </p>
        <p>
          점 하나가 결제 한 건입니다. 모두 {formatter.format(props.total)}개이고, 흰 점{" "}
          {formatter.format(props.highlighted)}개는 얼굴 인식 결제입니다.
        </p>
      </div>
      <div aria-hidden="true">
        <canvas ref={canvas} class={styles.canvas} />
      </div>
    </div>
  );
}
