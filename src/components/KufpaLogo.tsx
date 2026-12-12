export type LogoVariant = 'color' | 'reverse' | 'mono' | 'black' | 'white';

const PALETTE: Record<
  LogoVariant,
  { p1: string; p2: string; p3: string; bs: string; tx: string; sb: string }
> = {
  color: {
    p1: '#8FC9A3',
    p2: '#2E7D4F',
    p3: '#5BA777',
    bs: '#6B4E2E',
    tx: '#1F5C3A',
    sb: '#4f6b5b',
  },
  reverse: {
    p1: '#B9DEC6',
    p2: '#E8F3EC',
    p3: '#8FC9A3',
    bs: '#B9DEC6',
    tx: '#FFFFFF',
    sb: '#B9DEC6',
  },
  mono: {
    p1: '#1F5C3A',
    p2: '#1F5C3A',
    p3: '#1F5C3A',
    bs: '#1F5C3A',
    tx: '#1F5C3A',
    sb: '#1F5C3A',
  },
  black: {
    p1: '#111111',
    p2: '#111111',
    p3: '#111111',
    bs: '#111111',
    tx: '#111111',
    sb: '#111111',
  },
  white: {
    p1: '#FFFFFF',
    p2: '#FFFFFF',
    p3: '#FFFFFF',
    bs: '#FFFFFF',
    tx: '#FFFFFF',
    sb: '#FFFFFF',
  },
};

export function KufpaSymbol({
  variant = 'color',
  className = 'h-9 w-9',
  label,
}: {
  variant?: LogoVariant;
  className?: string;
  label?: string;
}) {
  const c = PALETTE[variant];
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <rect x="10" y="36" width="20" height="60" rx="10" fill={c.p1} />
      <rect x="40" y="6" width="20" height="90" rx="10" fill={c.p2} />
      <rect x="70" y="24" width="20" height="72" rx="10" fill={c.p3} />
      <rect x="2" y="97" width="96" height="3" rx="1.5" fill={c.bs} />
    </svg>
  );
}

export function KufpaLockup({
  variant = 'color',
  layout = 'horizontal',
  lang = 'en',
  size = 'md',
  className = '',
}: {
  variant?: LogoVariant;
  layout?: 'horizontal' | 'vertical';
  lang?: 'en' | 'ko';
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const c = PALETTE[variant];
  const sizeClass =
    size === 'xs'
      ? 'text-[9px]'
      : size === 'sm'
      ? 'text-[10px] sm:text-[12px]'
      : size === 'lg'
      ? 'text-[11px] min-[380px]:text-[13px] sm:text-[20px]'
      : 'text-[11px] sm:text-[15px]';

  const isVertical = layout === 'vertical';

  return (
    <div
      role="img"
      aria-label="사단법인 한국도시숲진흥협회 로고"
      className={`inline-flex max-w-full items-center gap-[0.7em] leading-[1.2] ${sizeClass} ${
        isVertical ? 'flex-col text-center' : 'text-left'
      } ${className}`}
    >
      <KufpaSymbol
        variant={variant}
        className={isVertical ? 'h-[4em] w-[4em] shrink-0' : 'h-[3.4em] w-[3.4em] shrink-0'}
      />
      <div className={`flex min-w-0 flex-col gap-[0.22em] ${isVertical ? 'items-center' : 'items-start'}`}>
        <span
          className="text-[0.62em] tracking-[0.25em]"
          style={{ color: c.sb }}
        >
          사단법인
        </span>
        <span
          className="whitespace-nowrap text-[1.68em] leading-[1.1] font-bold tracking-[-0.02em]"
          style={{ color: c.tx }}
        >
          한국도시숲진흥협회
        </span>
        {lang === 'en' && (
          <span className="text-[0.62em]" style={{ color: c.sb }}>
            Korea Urban Forest Promotion Association
          </span>
        )}
      </div>
    </div>
  );
}
