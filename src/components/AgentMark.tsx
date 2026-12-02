import React from 'react'
import { motion } from 'framer-motion'
import { SPRING_SNAPPY } from './MotionPrimitives'

interface TraceBrandMarkProps {
  size?: number
  className?: string
}

/**
 * Geometric OpenAI-inspired 6-node blossom/knot logo mark for Trace.
 */
export const TraceBrandMark: React.FC<TraceBrandMarkProps> = ({
  size = 36,
  className = '',
}) => {
  return (
    <motion.div
      whileHover={{ rotate: 30, scale: 1.07 }}
      transition={SPRING_SNAPPY}
      style={{ width: size, height: size }}
      className={`rounded-full bg-[#0B0B0F] flex items-center justify-center shrink-0 shadow-xs ${className}`}
    >
      <svg
        width={size * 0.62}
        height={size * 0.62}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* 6 orbital dots forming an OpenAI-inspired geometric rosette */}
        <circle cx="16" cy="6.2" r="2.6" fill="#C9B8FF" />
        <circle cx="24.5" cy="11.1" r="2.6" fill="#FFFFFF" />
        <circle cx="24.5" cy="20.9" r="2.6" fill="#C9B8FF" />
        <circle cx="16" cy="25.8" r="2.6" fill="#FFFFFF" />
        <circle cx="7.5" cy="20.9" r="2.6" fill="#C9B8FF" />
        <circle cx="7.5" cy="11.1" r="2.6" fill="#FFFFFF" />
        {/* Delicate connecting ring & core */}
        <circle
          cx="16"
          cy="16"
          r="9.8"
          stroke="#C9B8FF"
          strokeOpacity="0.35"
          strokeWidth="1.2"
        />
        <circle cx="16" cy="16" r="3.1" fill="#C9B8FF" />
      </svg>
    </motion.div>
  )
}

interface AgentOrbAvatarProps {
  accent?: string
  softBg?: string
  size?: 'xs' | 'sm' | 'md' | 'lg'
  thinking?: boolean
  className?: string
}

const SIZE_MAP = {
  xs: 28,
  sm: 36,
  md: 44,
  lg: 68,
}

/**
 * Animated OpenAI-style dot-ring / orbital AI Agent avatar.
 * Smoothly breathes and rotates when `thinking` is true.
 */
export const AgentOrbAvatar: React.FC<AgentOrbAvatarProps> = ({
  accent = '#8F6BFF',
  softBg = '#EFE8FF',
  size = 'sm',
  thinking = false,
  className = '',
}) => {
  const px = SIZE_MAP[size]
  const svgSize = Math.round(px * 0.68)

  return (
    <div
      style={{ width: px, height: px, backgroundColor: softBg }}
      className={`rounded-full flex items-center justify-center shrink-0 border border-[#0B0B0F]/8 relative overflow-hidden ${className}`}
    >
      <motion.svg
        width={svgSize}
        height={svgSize}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        animate={
          thinking
            ? { rotate: 360, scale: [1, 1.08, 1] }
            : { rotate: [0, 8, 0, -8, 0] }
        }
        transition={
          thinking
            ? {
                rotate: { duration: 2.4, repeat: Infinity, ease: 'linear' },
                scale: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' },
              }
            : { duration: 7, repeat: Infinity, ease: 'easeInOut' }
        }
        aria-hidden="true"
      >
        {/* Outer 6-dot ring */}
        {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
          const rad = (deg * Math.PI) / 180
          const cx = 18 + Math.cos(rad) * 10.5
          const cy = 18 + Math.sin(rad) * 10.5
          return (
            <motion.circle
              key={deg}
              cx={cx}
              cy={cy}
              r={idx % 2 === 0 ? 3.1 : 2.5}
              fill={idx % 2 === 0 ? '#0B0B0F' : accent}
              animate={
                thinking
                  ? {
                      opacity: [0.35, 1, 0.35],
                      r: [2.2, 3.4, 2.2],
                    }
                  : { opacity: [0.85, 1, 0.85] }
              }
              transition={{
                duration: thinking ? 0.9 : 3,
                repeat: Infinity,
                delay: idx * 0.12,
                ease: 'easeInOut',
              }}
            />
          )
        })}

        {/* Inner core pulse */}
        <motion.circle
          cx="18"
          cy="18"
          r="3.8"
          fill={accent}
          animate={
            thinking
              ? { scale: [0.85, 1.25, 0.85] }
              : { scale: [0.95, 1.08, 0.95] }
          }
          transition={{
            duration: thinking ? 0.8 : 2.6,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
      </motion.svg>
    </div>
  )
}
