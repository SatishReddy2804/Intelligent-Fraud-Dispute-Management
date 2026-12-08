interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  subtitle?: string;
  inverted?: boolean;
}

export function BrandLogo({ size = 'md', subtitle, inverted = false }: BrandLogoProps) {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-10 w-10' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} relative flex items-center justify-center rounded-xl shadow-sm`}
        style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-foreground)' }}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5" aria-hidden="true">
          <path
            d="M12 2.5L4.5 5.8v5.6c0 4.9 3.2 9.4 7.5 10.6 4.3-1.2 7.5-5.7 7.5-10.6V5.8L12 2.5z"
            stroke="currentColor"
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          <path
            d="M8.5 12.2l2.3 2.3 4.8-4.8"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${textSize}`}
          style={{ color: inverted ? '#f8fafc' : 'var(--text-primary)' }}
        >
          SafeTrace
        </span>
        {subtitle && (
          <span
            className="mt-0.5 text-[10px] font-medium uppercase tracking-wider"
            style={{ color: inverted ? '#94a3b8' : 'var(--text-muted)' }}
          >
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}
