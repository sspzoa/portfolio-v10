import { profile } from "~/lib/profile";

export function SiteFooter() {
  return (
    <footer class="page-column pb-10 text-caption text-muted print:hidden">
      <p class="border-line border-t pt-6 text-center">
        © {new Date().getFullYear()} {profile.englishName}
      </p>
    </footer>
  );
}
