import { profile } from "~/lib/profile";

export function SiteFooter() {
  return (
    <footer class="page-column pb-10 text-caption text-muted print:hidden">
      <div class="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1 border-line border-t pt-6">
        <span>
          © {new Date().getFullYear()} {profile.englishName}
        </span>
        <span class="break-keep">
          이 페이지에는 토스팀에서 제공한 머니그라피 서체와 토스페이스가 적용되어 있습니다.
        </span>
      </div>
    </footer>
  );
}
