import {
  getStressHexColor,
  getStressLevelFromScore,
} from "@/lib/stressAnalysis";
import React from "react";

interface StressGaugeProps {
  score: number;
  size?: number;
}

export function StressGauge({ score, size = 200 }: StressGaugeProps) {
  const radius = (size / 2) * 0.75;
  const center = size / 2;
  const strokeWidth = size * 0.06;

  // Arc spans 240 degrees (from 150deg to 390deg / 30deg)
  const startAngle = 150;
  const sweepAngle = 240;
  const endAngle = startAngle + sweepAngle;

  function polarToCartesian(angle: number, r: number) {
    const rad = ((angle - 90) * Math.PI) / 180;
    return {
      x: center + r * Math.cos(rad),
      y: center + r * Math.sin(rad),
    };
  }

  function describeArc(startDeg: number, endDeg: number, r: number) {
    const start = polarToCartesian(startDeg, r);
    const end = polarToCartesian(endDeg, r);
    const largeArc = endDeg - startDeg <= 180 ? "0" : "1";
    return `M ${start.x} ${start.y} A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`;
  }

  const clampedScore = Math.max(0, Math.min(100, score));
  const fillEndAngle = startAngle + (sweepAngle * clampedScore) / 100;
  const color = getStressHexColor(clampedScore);
  const level = getStressLevelFromScore(clampedScore);

  const arcLength = 2 * Math.PI * radius * (sweepAngle / 360);

  return (
    <div className="flex flex-col items-center gap-2">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Stress score: ${score} - ${level}`}
      >
        <title>
          Stress Score: {score}/100 — {level}
        </title>
        {/* Background track */}
        <path
          d={describeArc(startAngle, endAngle, radius)}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="text-muted opacity-20"
        />

        {/* Colored fill track */}
        {clampedScore > 0 && (
          <path
            d={describeArc(startAngle, fillEndAngle, radius)}
            fill="none"
            stroke={color}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            style={{
              strokeDasharray: arcLength,
              strokeDashoffset: 0,
              transition: "stroke-dashoffset 1s ease-out",
            }}
          />
        )}

        {/* Tick marks */}
        {[0, 25, 50, 75, 100].map((tick) => {
          const tickAngle = startAngle + (sweepAngle * tick) / 100;
          const outerPoint = polarToCartesian(
            tickAngle,
            radius + strokeWidth / 2 + 4,
          );
          const innerPoint = polarToCartesian(
            tickAngle,
            radius - strokeWidth / 2 - 4,
          );
          return (
            <line
              key={tick}
              x1={innerPoint.x}
              y1={innerPoint.y}
              x2={outerPoint.x}
              y2={outerPoint.y}
              stroke="currentColor"
              strokeWidth={2}
              className="text-muted-foreground opacity-40"
            />
          );
        })}

        {/* Score text */}
        <text
          x={center}
          y={center - size * 0.02}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.2}
          fontWeight="700"
          fill={color}
          fontFamily="Sora, sans-serif"
        >
          {clampedScore}
        </text>

        {/* Level label */}
        <text
          x={center}
          y={center + size * 0.14}
          textAnchor="middle"
          dominantBaseline="middle"
          fontSize={size * 0.075}
          fontWeight="600"
          fill={color}
          fontFamily="Figtree, sans-serif"
        >
          {level}
        </text>

        {/* Min/Max labels */}
        {(() => {
          const minPos = polarToCartesian(startAngle, radius);
          const maxPos = polarToCartesian(endAngle, radius);
          return (
            <>
              <text
                x={minPos.x - 4}
                y={minPos.y + 4}
                textAnchor="end"
                fontSize={size * 0.055}
                className="fill-muted-foreground"
                opacity="0.7"
              >
                0
              </text>
              <text
                x={maxPos.x + 4}
                y={maxPos.y + 4}
                textAnchor="start"
                fontSize={size * 0.055}
                className="fill-muted-foreground"
                opacity="0.7"
              >
                100
              </text>
            </>
          );
        })()}
      </svg>
    </div>
  );
}
