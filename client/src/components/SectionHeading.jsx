import Reveal from './Reveal';

export default function SectionHeading({ eyebrow, title, accent, description }) {
  return (
    <Reveal className="mx-auto mb-12 max-w-2xl text-center">
      <p className="font-mono text-xs font-semibold uppercase tracking-[0.3em] text-teal">{eyebrow}</p>
      <h2 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">
        {title} {accent && <span className="text-gradient">{accent}</span>}
      </h2>
      {description && <p className="mt-4 leading-relaxed text-muted">{description}</p>}
      <div className="mx-auto mt-6 h-1 w-16 rounded-full bg-gradient-to-r from-teal to-gold" aria-hidden />
    </Reveal>
  );
}
