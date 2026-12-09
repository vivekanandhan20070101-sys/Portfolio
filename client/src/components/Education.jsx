import { GraduationCap, MapPin, BookOpen, CalendarDays, Award } from 'lucide-react';
import SectionHeading from './SectionHeading';
import Reveal from './Reveal';
import { usePortfolio } from '../context/PortfolioContext';

export default function Education() {
  const { profile } = usePortfolio();
  const rows = [
    { icon: GraduationCap, label: 'Institution', value: profile.college },
    { icon: BookOpen, label: 'Course', value: profile.course },
    { icon: MapPin, label: 'Location', value: profile.location },
    { icon: CalendarDays, label: 'Academic Year', value: profile.academicYear || '—' },
    { icon: CalendarDays, label: 'Graduation Year', value: profile.graduationYear || '—' },
    { icon: Award, label: 'Marks / CGPA', value: profile.marks || '—' },
  ];

  return (
    <section id="education" className="scroll-mt-24 bg-[#050d10]/60 py-24">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <SectionHeading eyebrow="Education" title="Where I'm" accent="studying" />
        <Reveal className="mx-auto max-w-3xl">
          <article className="glass card-hover relative overflow-hidden rounded-3xl p-8 sm:p-10">
            <div className="absolute -right-8 -top-8 h-36 w-36 rounded-full bg-teal/15 blur-2xl" aria-hidden />
            <div className="relative flex items-start gap-5">
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-gold/40 bg-gold/10 text-gold"><GraduationCap size={30} aria-hidden /></span>
              <div>
                <h3 className="font-display text-2xl font-bold text-white">{profile.college}</h3>
                <p className="mt-1 text-gold">Bachelor’s in {profile.course}</p>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  I'm studying {profile.course} at {profile.college}, building strong foundations in programming, web development, databases, networks and emerging technologies such as AI and IoT.
                </p>
              </div>
            </div>
            <dl className="relative mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {rows.map(r => (
                <div key={r.label} className="rounded-2xl border border-teal/15 bg-base/60 px-4 py-3.5">
                  <dt className="flex items-center gap-1.5 text-xs uppercase tracking-wider text-muted"><r.icon size={13} className="text-teal" aria-hidden />{r.label}</dt>
                  <dd className="mt-1.5 font-semibold text-soft">{r.value}</dd>
                </div>
              ))}
            </dl>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
