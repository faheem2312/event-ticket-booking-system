interface VitaLogoMarkProps {
  size?: 'sm' | 'lg';
}

/**
 * Minimal dark badge featuring Vita's geometric Neon Lime "V" monogram.
 */
export function VitaLogoMark({ size = 'sm' }: VitaLogoMarkProps) {
  const containerClasses =
    size === 'lg'
      ? 'h-12 w-12 rounded-2xl shadow-[0_0_24px_-4px_rgba(198,241,53,0.35)]'
      : 'h-9 w-9 rounded-xl shadow-[0_0_18px_-4px_rgba(198,241,53,0.3)]';

  const svgClasses = size === 'lg' ? 'h-7 w-7' : 'h-5 w-5';

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center border border-[#C6F135]/40 bg-[#121212] ${containerClasses}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className={svgClasses}
      >
        <path
          d="M6.5 8H11.5L16 19.4V25.2H14L6.5 8Z"
          fill="#B2DF1B"
        />
        <path
          d="M25.5 8H20.5L16 19.4V25.2H18L25.5 8Z"
          fill="#C6F135"
        />
      </svg>
    </span>
  );
}
