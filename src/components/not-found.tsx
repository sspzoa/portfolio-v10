import { Meta, Title } from "@solidjs/meta";
import { HttpStatusCode } from "@solidjs/start";
import { StatusPage } from "~/components/status-page";
import { profile } from "~/lib/profile";

export function NotFound() {
  return (
    <StatusPage title="찾는 페이지가 없습니다." description="주소가 바뀌었거나 삭제된 페이지입니다.">
      <HttpStatusCode code={404} />
      <Title>{`찾는 페이지가 없습니다, ${profile.name}`}</Title>
      <Meta name="robots" content="noindex" />
      <a href="/">첫 화면으로 가기</a>
    </StatusPage>
  );
}
