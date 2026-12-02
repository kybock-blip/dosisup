import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '사단법인 한국도시숲진흥협회',
  description: '도시숲 보전과 확충을 위한 사단법인 한국도시숲진흥협회 공식 홈페이지 및 전자결재',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link
          rel="stylesheet"
          href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&family=Noto+Serif+KR:wght@500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen antialiased selection:bg-forest-soft selection:text-forest">
        {children}
      </body>
    </html>
  );
}
