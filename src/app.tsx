import { Link, MetaProvider } from "@solidjs/meta";
import { Router } from "@solidjs/router";
import { HttpStatusCode } from "@solidjs/start";
import { FileRoutes } from "@solidjs/start/router";
import { ErrorBoundary, Suspense } from "solid-js";
import { StatusPage } from "~/components/status-page";
import { canonicalUrl } from "~/lib/seo";
import "~/styles/app.css";

export default function App() {
  return (
    <Router
      explicitLinks
      root={(props) => (
        <MetaProvider>
          <Link rel="canonical" href={canonicalUrl(props.location.pathname)} />
          <ErrorBoundary
            fallback={
              <StatusPage title="페이지를 표시하지 못했습니다." description="잠시 후 다시 시도해 주세요.">
                <HttpStatusCode code={500} />
                <a href={props.location.pathname}>다시 열기</a>
              </StatusPage>
            }>
            <Suspense>{props.children}</Suspense>
          </ErrorBoundary>
        </MetaProvider>
      )}>
      <FileRoutes />
    </Router>
  );
}
