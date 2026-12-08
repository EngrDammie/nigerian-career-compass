import { cn } from '@/lib/utils'

interface ScoreRingProps {
  score: number // 0-100
  size?: number
  strokeWidth?: number
  showLabel?: boolean
  label?: string
  tier?: 'match' | 'reach' | 'safety'
}

export function ScoreRing({ score, size = 48, strokeWidth = 4, showLabel = true, label = 'Match', tier }: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  // Determine color based on tier or score
  let strokeColor = 'var(--tier-match)'
  if (tier === 'reach' || score < 40) {
    strokeColor = 'var(--tier-reach)'
  } else if (tier === 'safety' || score < 70) {
    strokeColor = 'var(--tier-safety)'
  }

  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            transform: 'rotate(-90deg)',
            transformOrigin: 'center',
            transition: 'stroke-dashoffset 0.5s ease-out',
          }}
        />
        <text
          x={size / 2}
          y={size / 2}
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="var(--font-sans)"
          fontSize={size * 0.36}
          fontWeight={800}
          fill="var(--text)"
        >
          {Math.round(score)}
        </text>
      </svg>
      {showLabel && (
        <span className={cn(
          'text-[10px] font-bold tracking-wide uppercase whitespace-nowrap leading-none',
          tier === 'match' ? 'text-[var(--tier-match-ink)]' :
          tier === 'reach' ? 'text-[var(--tier-reach-ink)]' :
          tier === 'safety' ? 'text-[var(--tier-safety-ink)]' : 'text-[var(--text-3)]'
        )}>
          {label}
        </span>
      )}
    </div>
  )
}