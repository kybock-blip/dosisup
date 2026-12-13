import type { Metadata } from 'next';
import PublicShell from '@/components/PublicShell';
import { KufpaLockup, KufpaSymbol, type LogoVariant } from '@/components/KufpaLogo';

export const metadata: Metadata = {
  title: 'CI 소개',
  description: '사단법인 한국도시숲진흥협회의 공식 상징(심볼·시그니처)과 색상·서체·사용 규정 안내',
};

const COLOR_SWATCHES = [
  { name: '메인 그린', hex: '#1F5C3A', rgb: 'RGB 31 92 58', text: '#FFFFFF', border: false },
  { name: '리프 그린', hex: '#2E7D4F', rgb: 'RGB 46 125 79', text: '#FFFFFF', border: false },
  { name: '민트 그린', hex: '#5BA777', rgb: 'RGB 91 167 119', text: '#0F2A1A', border: false },
  { name: '라이트 그린', hex: '#8FC9A3', rgb: 'RGB 143 201 163', text: '#0F2A1A', border: false },
  { name: '페일 그린', hex: '#E8F3EC', rgb: 'RGB 232 243 236', text: '#0F2A1A', border: true },
  { name: '어스 브라운', hex: '#6B4E2E', rgb: 'RGB 107 78 46', text: '#FFFFFF', border: false },
];

const COLOR_VERSIONS: { variant: LogoVariant; bg: string; cap: string }[] = [
  { variant: 'color', bg: '#FFFFFF', cap: '컬러. 흰색 또는 밝은 배경의 기본 버전' },
  { variant: 'reverse', bg: '#1F5C3A', cap: '반전. 메인 그린 배경에 사용' },
  { variant: 'mono', bg: '#FFFFFF', cap: '단색 녹색. 1도 인쇄, 도장, 각인' },
  { variant: 'black', bg: '#FFFFFF', cap: '흑백. 흑백 인쇄, 팩스, 신문 광고' },
  { variant: 'white', bg: '#3B4A41', cap: '흰색. 사진이나 어두운 배경 위' },
];

export default function CiPage() {
  return (
    <PublicShell active="/ci">
      <main>
        {/* 페이지 머리글 */}
        <section className="border-b border-[#d8ddd9] bg-[#ffffff] py-12 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-8">
            <h1 className="text-[32px] leading-[1.3] font-bold tracking-tight text-[#222222] sm:text-[40px]">
              CI 소개
            </h1>
            <p className="mt-4 max-w-[720px] text-[16px] leading-[1.7] text-[#555e59]">
              사단법인 한국도시숲진흥협회의 상징(안)과 로고 사용 기준을 소개합니다. 협회의 이름으로 제작하는
              홍보물과 공식 문서의 로고 적용 시 아래 기준을 참고해 주세요.
            </p>

            <div className="mt-8 flex justify-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white px-4 py-8 sm:justify-start sm:px-9 sm:py-10">
              <KufpaLockup variant="color" layout="horizontal" lang="en" size="lg" />
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-[1200px] space-y-12 px-4 py-12 sm:px-8 sm:py-16">
          {/* 1. 심볼 */}
          <section className="grid gap-6 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">심볼</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="grid min-h-[210px] place-items-center rounded-[4px] border border-[#d8ddd9] bg-white p-8">
                <KufpaSymbol variant="color" className="h-36 w-36" label="협회 심볼" />
              </div>
              <div className="flex flex-col justify-center rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6">
                <h3 className="text-[18px] font-bold text-[#222222]">건물이자 나무</h3>
                <p className="mt-2 text-[16px] leading-[1.7] text-[#222222]">
                  세 개의 둥근 기둥은 도시의 건물이면서 한 그루씩 선 나무입니다. 도시와 숲이 따로가
                  아니라 하나라는 뜻을 담았습니다.
                </p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[15px] leading-[1.6] text-[#555e59]">
                  <li>서로 다른 높이는 숲이 층층이 자라고 도시와 함께 성장하는 모습입니다.</li>
                  <li>아래의 가로선은 도시의 땅에 뿌리내린 협회의 기반입니다.</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 2. 시그니처 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">시그니처</h2>
            <div>
              <p className="text-[16px] text-[#555e59]">
                심볼과 협회명을 묶은 형태입니다. 공간에 따라 아래 네 가지 중에서 고르세요.
              </p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="grid min-h-[160px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
                    <KufpaLockup variant="color" layout="horizontal" lang="en" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">
                    가로형 국영문. 홈페이지 상단, 공문서 머리글, 이메일 서명의 기본형
                  </p>
                </div>
                <div>
                  <div className="grid min-h-[160px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
                    <KufpaLockup variant="color" layout="horizontal" lang="ko" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">가로형 국문. 좁은 공간이나 국내 전용 자료</p>
                </div>
                <div>
                  <div className="grid min-h-[190px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
                    <KufpaLockup variant="color" layout="vertical" lang="en" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">세로형 국영문. 현수막, 표지, 명판</p>
                </div>
                <div>
                  <div className="grid min-h-[190px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
                    <KufpaLockup variant="color" layout="vertical" lang="ko" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">세로형 국문. 정사각형에 가까운 공간</p>
                </div>
              </div>
            </div>
          </section>

          {/* 3. 색상 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">색상</h2>
            <div>
              <p className="text-[16px] leading-[1.7] text-[#555e59]">
                숲을 닮은 녹색 다섯 가지와 땅을 뜻하는 갈색 한 가지입니다. 로고의 협회명 워드마크와
                공식 인쇄물 제목에는 메인 그린(#1F5C3A)을 기본으로 하며, 웹 UI에서는 접근성과 대비를
                고려한 확장 그린 팔레트를 병행합니다.
              </p>
              <div className="mt-4 grid grid-cols-2 gap-3.5 sm:grid-cols-3">
                {COLOR_SWATCHES.map((sw) => (
                  <div
                    key={sw.hex}
                    className="flex min-h-[112px] flex-col justify-end rounded-[4px] p-4 text-[14px] leading-relaxed"
                    style={{
                      backgroundColor: sw.hex,
                      color: sw.text,
                      border: sw.border ? '1px solid #d8ddd9' : undefined,
                    }}
                  >
                    <strong className="text-[15px] font-bold">{sw.name}</strong>
                    <span className="font-mono">{sw.hex}</span>
                    <span className="font-mono opacity-85">{sw.rgb}</span>
                  </div>
                ))}
              </div>
              <p className="mt-3 text-[14px] text-[#555e59]">
                인쇄용 CMYK 값은 인쇄소에서 색상을 확인한 뒤 확정합니다.
              </p>
            </div>
          </section>

          {/* 4. 서체 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">서체</h2>
            <div>
              <p className="text-[16px] text-[#555e59]">
                협회의 공식 서체는 Pretendard입니다. 협회명은 Bold, 보조 문구와 본문은 Regular를 씁니다.
              </p>
              <div className="mt-4 rounded-[4px] border border-[#d8ddd9] bg-white p-5 text-lg leading-snug break-words text-[#222222] sm:p-7 sm:text-2xl">
                <div className="font-bold">한국도시숲진흥협회</div>
                <div className="mt-1 font-semibold">도시와 숲이 하나가 되는 일</div>
                <div className="mt-1 font-normal">
                  Korea Urban Forest Promotion Association 0123456789
                </div>
              </div>
              <p className="mt-2.5 text-[14px] text-[#555e59]">
                Pretendard는 SIL Open Font License 1.1로 배포되는 서체입니다. 홈페이지에는 웹폰트로
                적용하세요.
              </p>
            </div>
          </section>

          {/* 5. 색상 버전 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">색상 버전</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {COLOR_VERSIONS.map((item) => (
                <div key={item.variant}>
                  <div
                    className="grid min-h-[150px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] p-4 sm:p-6"
                    style={{ backgroundColor: item.bg }}
                  >
                    <KufpaLockup variant={item.variant} layout="horizontal" lang="en" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">{item.cap}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 6. 여백과 크기 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">여백과 크기</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="grid min-h-[180px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-4 sm:p-6">
                <div className="border border-dashed border-[#1F5C3A] p-4 sm:p-6">
                  <KufpaLockup variant="color" layout="horizontal" lang="en" size="sm" />
                </div>
              </div>
              <div className="rounded-[4px] border border-[#d8ddd9] bg-[#f6f7f6] p-6">
                <h3 className="text-[18px] font-bold text-[#222222]">최소 여백</h3>
                <p className="mt-1.5 text-[16px] leading-[1.7] text-[#555e59]">
                  로고 사방에 심볼 높이의 절반 이상을 비웁니다. 다른 글자나 그림이 이 안으로 들어오면
                  안 됩니다.
                </p>
                <h3 className="mt-5 text-[18px] font-bold text-[#222222]">최소 크기</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-[#555e59]">
                  <li>가로형: 가로 120px, 인쇄 시 30mm 이상</li>
                  <li>세로형: 가로 80px, 인쇄 시 20mm 이상</li>
                  <li>심볼 단독: 16px, 인쇄 시 5mm 이상</li>
                </ul>
              </div>
            </div>
          </section>

          {/* 7. 심볼 활용 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">심볼 활용</h2>
            <div>
              <p className="text-[16px] text-[#555e59]">
                작은 공간에는 심볼만 씁니다. 파비콘, SNS 프로필, 앱 아이콘에 적용한 예입니다.
              </p>
              <div className="mt-4 flex flex-wrap items-center gap-4">
                <div className="grid h-24 w-24 place-items-center rounded-[16px] border border-[#d8ddd9] bg-[#1F5C3A]">
                  <KufpaSymbol variant="reverse" className="h-14 w-14" label="짙은 녹색 사각 아이콘 예시" />
                </div>
                <div className="grid h-24 w-24 place-items-center rounded-[16px] border border-[#d8ddd9] bg-white">
                  <KufpaSymbol variant="color" className="h-14 w-14" label="흰 배경 사각 아이콘 예시" />
                </div>
                <div className="grid h-24 w-24 place-items-center rounded-full border border-[#d8ddd9] bg-[#2E7D4F]">
                  <KufpaSymbol variant="reverse" className="h-14 w-14" label="녹색 원형 아이콘 예시" />
                </div>
                <div className="grid h-24 w-24 place-items-center rounded-full border border-[#d8ddd9] bg-[#E8F3EC]">
                  <KufpaSymbol variant="color" className="h-14 w-14" label="연녹색 원형 아이콘 예시" />
                </div>
              </div>
            </div>
          </section>

          {/* 8. 응용 예시 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">응용 예시</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <div className="flex aspect-[9/5] w-full max-w-[320px] flex-col justify-between rounded-[4px] border border-[#d8ddd9] bg-white p-4 text-xs text-[#222222]">
                  <KufpaLockup variant="color" layout="horizontal" lang="ko" size="xs" />
                  <div className="leading-relaxed">
                    <strong className="text-sm font-bold">홍길동</strong> 사무국장
                    <br />
                    00-0000-0000
                    <br />
                    email@example.or.kr
                  </div>
                </div>
                <p className="mt-2 text-[14px] text-[#555e59]">명함 앞면</p>
              </div>
              <div>
                <div className="flex aspect-[9/5] w-full max-w-[320px] items-center justify-center rounded-[4px] border border-[#1F5C3A] bg-[#1F5C3A] p-4">
                  <KufpaLockup variant="reverse" layout="vertical" lang="en" size="xs" />
                </div>
                <p className="mt-2 text-[14px] text-[#555e59]">명함 뒷면</p>
              </div>
            </div>
          </section>

          {/* 9. 사용 금지 */}
          <section className="grid gap-6 border-t border-[#d8ddd9] pt-10 md:grid-cols-[180px_1fr]">
            <h2 className="text-[22px] font-bold text-[#222222]">사용 금지</h2>
            <div>
              <p className="text-[16px] text-[#555e59]">로고의 모양과 색을 임의로 바꾸지 마세요.</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div>
                  <div className="relative grid min-h-[150px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-6">
                    <span aria-hidden="true" className="absolute top-2.5 right-3.5 font-bold text-[#9e2a2b]">
                      ✕
                    </span>
                    <div className="scale-x-[1.3]">
                      <KufpaLockup variant="color" layout="horizontal" lang="ko" size="sm" />
                    </div>
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">비율을 늘리거나 줄이기</p>
                </div>
                <div>
                  <div className="relative grid min-h-[150px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-6">
                    <span aria-hidden="true" className="absolute top-2.5 right-3.5 font-bold text-[#9e2a2b]">
                      ✕
                    </span>
                    <div className="hue-rotate-[160deg]">
                      <KufpaLockup variant="color" layout="horizontal" lang="ko" size="sm" />
                    </div>
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">정해진 색 외의 색으로 바꾸기</p>
                </div>
                <div>
                  <div className="relative grid min-h-[150px] place-items-center overflow-hidden rounded-[4px] border border-[#d8ddd9] bg-white p-6">
                    <span aria-hidden="true" className="absolute top-2.5 right-3.5 font-bold text-[#9e2a2b]">
                      ✕
                    </span>
                    <div className="-rotate-10 drop-shadow-[4px_4px_3px_rgba(0,0,0,0.45)]">
                      <KufpaLockup variant="color" layout="horizontal" lang="ko" size="sm" />
                    </div>
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">기울이거나 그림자 넣기</p>
                </div>
                <div>
                  <div className="relative grid min-h-[150px] place-items-center overflow-hidden rounded-[4px] border border-[#5BA777] bg-[#5BA777] p-6">
                    <span aria-hidden="true" className="absolute top-2.5 right-3.5 font-bold text-[#9e2a2b]">
                      ✕
                    </span>
                    <KufpaLockup variant="color" layout="horizontal" lang="ko" size="sm" />
                  </div>
                  <p className="mt-2 text-[14px] text-[#555e59]">배경과 대비가 부족한 곳에 놓기</p>
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    </PublicShell>
  );
}
