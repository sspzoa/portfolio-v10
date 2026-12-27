export const extendedFontStylesheets = [
  "https://cdn.jsdelivr.net/gh/wanteddev/wanted-sans@v1.0.3/packages/wanted-sans/fonts/webfonts/variable/split/WantedSansVariable.min.css",
  "https://fonts.googleapis.com/css2?family=Hahmlet:wght@600&display=swap",
];

export function loadExtendedFonts() {
  for (const href of extendedFontStylesheets) {
    if (document.querySelector(`link[href="${href}"]`)) continue;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.append(link);
  }
}
