import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: '사단법인 한국도시숲진흥협회',
  description: '도시숲 보전과 확충을 위한 사단법인 한국도시숲진흥협회 공식 홈페이지 및 전자결재',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-stone-50 text-stone-900 antialiased">
        {children}
      </body>
    </html>
  );
}
