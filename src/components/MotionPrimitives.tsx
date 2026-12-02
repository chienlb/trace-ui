import React from 'react'
import { motion, type HTMLMotionProps } from 'framer-motion'

export const EASE_EDITORIAL = [0.22, 1, 0.36, 1] as const

export const SPRING_SNAPPY = {
  type: 'spring' as const,
  stiffness: 420,
  damping: 30,
  mass: 0.75,
}

interface KineticHeadlineProps {
  lines: string[]
  className?: string
  highlightWord?: string
  delay?: number
}

/**
 * Word-by-word masked reveal inspired by Jitter.video's snappy neo-grotesk motion.
 */
export const KineticHeadline: React.FC<KineticHeadlineProps> = ({
  lines,
  className = '',
  highlightWord,
  delay = 0,
}) => {
  let wordCounter = 0

  return (
    <h1 className={className}>
      {lines.map((line, lineIdx) => {
        const words = line.split(' ')
        return (
          <span key={lineIdx} className="block">
            {words.map((word, wIdx) => {
              const currentIndex = wordCounter++
              const isHighlighted =
                highlightWord &&
                word.toLowerCase().replace(/[^a-z0-9]/gi, '') ===
                  highlightWord.toLowerCase()

              return (
                <span
                  key={`${lineIdx}-${wIdx}`}
                  className="inline-block overflow-hidden align-bottom pb-[0.06em] mr-[0.22em] last:mr-0"
                >
                  <motion.span
                    className={`inline-block ${
                      isHighlighted
                        ? 'relative px-3 py-0.5 rounded-2xl bg-[#EFE8FF] text-[#0B0B0F]'
                        : ''
                    }`}
                    initial={{ y: '115%', opacity: 0 }}
                    animate={{ y: '0%', opacity: 1 }}
                    transition={{
                      duration: 0.65,
                      delay: delay + currentIndex * 0.055,
                      ease: EASE_EDITORIAL,
                    }}
                  >
                    {word}
                  </motion.span>
                </span>
              )
            })}
          </span>
        )
      })}
    </h1>
  )
}

interface PillButtonProps extends HTMLMotionProps<'button'> {
  variant?: 'primary' | 'lavender' | 'outline'
  size?: 'sm' | 'md' | 'lg'
  children: React.ReactNode
}

export const PillButton: React.FC<PillButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) => {
  const variantStyles = {
    primary:
      'bg-[#0B0B0F] text-white hover:bg-[#1E1E28] shadow-[0_8px_24px_-6px_rgba(11,11,15,0.28)]',
    lavender:
      'bg-[#EFE8FF] text-[#0B0B0F] hover:bg-[#E2D4FF] border border-[#D4C2FF]',
    outline:
      'bg-white text-[#0B0B0F] border border-[#0B0B0F]/15 hover:border-[#0B0B0F]/35 hover:bg-[#F7F7FA]',
  }[variant]

  const sizeStyles = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-[15px]',
    lg: 'px-7 py-4 text-base',
  }[size]

  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      transition={SPRING_SNAPPY}
      className={`inline-flex items-center justify-center gap-2 rounded-full font-semibold tracking-tight whitespace-nowrap shrink-0 cursor-pointer select-none transition-colors ${variantStyles} ${sizeStyles} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  )
}

interface RevealBlockProps {
  children: React.ReactNode
  className?: string
  delay?: number
}

export const RevealBlock: React.FC<RevealBlockProps> = ({
  children,
  className = '',
  delay = 0,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.16 }}
      transition={{ duration: 0.65, delay, ease: EASE_EDITORIAL }}
      className={className}
    >
      {children}
    </motion.div>
  )
}
