interface ScoreRingProps {
  score: number // 0-100
  size?: number
  strokeWidth?: number
  showLabel?: boolean
}

export function ScoreRing({ score, size = 48, strokeWidth = 4, showLabel = true }: ScoreRingProps) {
  const radius = (size - strokeWidth) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (score / 100) * circumference

  // Determine color based on score
  let strokeColor = 'var(--tier-match)'
  if (score < 40) strokeColor = 'var(--tier-reach)'
  else if (score < 70) strokeColor = 'var(--tier-safety)'

  return (
    <div className="flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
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
        {showLabel && (
          <text
            x={size / 2}
            y={size / 2 + 4}
            textAnchor="middle"
            dominantBaseline="middle"
            fontFamily="var(--font-sans)"
            fontSize={size * 0.18}
            fontWeight={700}
            fill="var(--text)"
          >
            {Math.round(score)}
          </text>
        )}
      </svg>
    </div>
  )
}