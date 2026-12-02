import React from 'react'

const BRANDS = [
  { name: 'Kinetik', tag: 'SaaS' },
  { name: 'Forma Studio', tag: 'Design' },
  { name: 'Nori Labs', tag: 'AI Tools' },
  { name: 'Veloce Pay', tag: 'Fintech' },
  { name: 'Pollen Cloud', tag: 'Infra' },
  { name: 'Atelier UI', tag: 'Components' },
  { name: 'Sora Docs', tag: 'Knowledge' },
  { name: 'Monolith', tag: 'DevTools' },
]

export const LogoMarquee: React.FC = () => {
  const items = [...BRANDS, ...BRANDS]

  return (
    <section className="py-10 border-y border-[#0B0B0F]/6 bg-[#FAFAFC] overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 mb-5 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#5C5C6E]">
          Trusted by fast-moving product teams shipping conversational AI
        </p>
      </div>

      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-[#FAFAFC] to-transparent z-10" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-[#FAFAFC] to-transparent z-10" />

        <div className="animate-marquee flex items-center gap-6">
          {items.map((brand, idx) => (
            <div
              key={`${brand.name}-${idx}`}
              className="flex items-center gap-3 px-5 py-2.5 rounded-full bg-white border border-[#0B0B0F]/8 shrink-0 shadow-[0_2px_8px_rgba(11,11,15,0.03)]"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-[#C9B8FF]" />
              <span className="font-display font-bold text-base tracking-tight text-[#0B0B0F]">
                {brand.name}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#F7F7FA] text-[#5C5C6E]">
                {brand.tag}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
