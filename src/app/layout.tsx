import type { Metadata } from 'next';
import './globals.css';

const BASE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://dosisup.vercel.app';

export const metadata: Metadata = {
  metadataBase: new URL(BASE_URL),
  title: {
    default: '사단법인 한국도시숲진흥협회',
    template: '%s | 사단법인 한국도시숲진흥협회',
  },
  description:
    '도시숲 보전과 확충, 산림 전문가 네트워크 및 시민 산림복지 증진을 위한 사단법인 한국도시숲진흥협회 공식 홈페이지',
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: '사단법인 한국도시숲진흥협회',
    title: '사단법인 한국도시숲진흥협회',
    description:
      '도시숲 보전과 확충, 산림 전문가 네트워크 및 시민 산림복지 증진을 위한 사단법인 한국도시숲진흥협회 공식 홈페이지',
  },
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
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#ffffff] text-[16px] leading-[1.7] text-[#222222] antialiased selection:bg-[#edf4f0] selection:text-[#1b4d35]">
        {children}
      </body>
    </html>
  );
}
