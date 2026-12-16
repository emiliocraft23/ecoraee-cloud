/**
 * Identidad grafica oficial UIDE (Universidad Internacional del Ecuador)
 * Basada en los Lineamientos de Marca UIDE:
 * - Pantone 221 C: #910048 (Vino)
 * - Pantone 288 C: #002d72 (Azul)
 * - Pantone 124 C: #EAAA00 (Dorado)
 */

export function UideIsotipo({ variant = 'positive', className = 'h-10 w-auto' }) {
  const uColor = variant === 'negative' ? '#FFFFFF' : '#910048'
  const iColor = '#EAAA00'

  return (
    <svg
      viewBox="0 0 100 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 6 L44 19.5 V72 C44 84 53 91 65 91 C74.5 91 82.5 85.8 87.5 78.2 C83.8 100.5 67.8 114 47.5 114 C25.5 114 12 97.5 12 73 Z"
        fill={uColor}
      />
      <path
        d="M52.5 23.2 L86 37.4 V64.5 C86 75.5 78.2 83 69.2 83 C60.2 83 52.5 75.5 52.5 64.5 Z"
        fill={iColor}
      />
    </svg>
  )
}

export function UideLogoHorizontal({
  variant = 'positive',
  compact = false,
  className = '',
}) {
  const isNegative = variant === 'negative'
  const textColor = isNegative ? 'text-white' : 'text-[#910048]'

  return (
    <div
      className={`inline-flex items-center gap-2.5 select-none ${className}`}
      aria-label="UIDE Powered by Arizona State University"
    >
      <UideIsotipo
        variant={variant}
        className={compact ? 'h-9 w-auto shrink-0' : 'h-11 w-auto shrink-0'}
      />
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-extrabold tracking-[0.04em] ${textColor} ${
            compact ? 'text-[22px]' : 'text-[26px]'
          }`}
        >
          UIDE
        </span>
        <span
          className={`mt-0.5 font-semibold tracking-tight ${textColor} ${
            compact ? 'text-[8.5px]' : 'text-[9.5px]'
          } opacity-95`}
        >
          Powered by
        </span>
        <span
          className={`font-bold tracking-tight ${textColor} ${
            compact ? 'text-[9.5px]' : 'text-[10.5px]'
          }`}
        >
          Arizona State University<sup className="text-[7px] font-semibold">®</sup>
        </span>
      </div>
    </div>
  )
}
