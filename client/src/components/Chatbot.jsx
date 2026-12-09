import { useEffect, useRef, useState } from 'react';
import { MessageCircle, X, Send, Bot } from 'lucide-react';
import { usePortfolio } from '../context/PortfolioContext';
import { apiGet } from '../services/api';

/**
 * Rule-based FAQ assistant. Answers ONLY from live portfolio data
 * (profile/skills/projects + certificate count). If the answer is not in
 * the portfolio data, it says so instead of inventing one.
 */
export default function Chatbot() {
  const { profile, skills, projects } = usePortfolio();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [certCount, setCertCount] = useState(null);
  const [messages, setMessages] = useState([
    { from: 'bot', text: `Hi! I'm Vivek Assistant. Ask me about ${profile.name.split(' ')[0]}'s skills, projects, education or how to contact him.` },
  ]);
  const bottomRef = useRef(null);
  const dataRef = useRef({ profile, skills, projects });
  dataRef.current = { profile, skills, projects };

  useEffect(() => {
    if (open && certCount === null) {
      apiGet('/api/certificates?limit=1')
        .then(d => setCertCount(d.total))
        .catch(() => setCertCount(null));
    }
  }, [open, certCount]);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages, open]);

  const answer = raw => {
    const q = raw.toLowerCase();
    const { profile: p, skills: sk, projects: pr } = dataRef.current;
    const skillNames = [...new Set(sk.map(s => s.name))];
    const byCat = {};
    sk.forEach(s => { (byCat[s.category] ||= []).push(s.name); });

    if (/(who is|about|introduce|yourself|vivek)/.test(q)) {
      return `${p.name} is an ${p.title} and ${p.course} student at ${p.college}, ${p.location}. ${p.intro || ''}`.trim();
    }
    if (/(skill|technolog|stack|programming|know|language)/.test(q)) {
      if (!skillNames.length) return "I don't have skill details in the portfolio data yet. Please contact Vivekanandhan directly for the latest information.";
      const parts = Object.entries(byCat).map(([c, names]) => `${c}: ${names.join(', ')}`);
      return `His skills include — ${parts.join(' · ')}.`;
    }
    if (/(project|built|developed|work on|portfolio)/.test(q)) {
      if (!pr.length) return "No projects are published in the portfolio data yet.";
      return `He has worked on: ${pr.map(x => `${x.title} (${x.status})`).join('; ')}. Open the Projects section for details.`;
    }
    if (/(contact|email|phone|reach|call|message)/.test(q)) {
      return `You can reach him at ${p.email} or ${p.phone}. The contact form at the bottom of this page also works.`;
    }
    if (/(certificate|certification|credential)/.test(q)) {
      if (certCount === null) return 'Certificate counts are loading — please check the Certificates section of this page.';
      return certCount > 0
        ? `Yes — ${certCount} published certificate${certCount === 1 ? '' : 's'} ${certCount === 1 ? 'is' : 'are'} available in the Certificates section, where you can search, filter and preview them.`
        : "No certificates have been published yet. Earned certificates will appear in the Certificates section as they are added.";
    }
    if (/(education|college|study|studying|course|degree)/.test(q)) {
      return `He studies ${p.course} at ${p.college}, ${p.location}${p.academicYear ? ` (${p.academicYear}` : ''}${p.academicYear ? ')' : ''}${p.graduationYear ? `. Graduation year: ${p.graduationYear}` : ''}.`;
    }
    if (/(resume|cv)/.test(q)) {
      return 'The Resume section on this page has the download button whenever a resume PDF has been uploaded.';
    }
    if (/(github|linkedin|social)/.test(q)) {
      return `GitHub: ${p.githubUrl} · LinkedIn: ${p.linkedinUrl}`;
    }
    if (new RegExp(p.name.split(' ')[0].toLowerCase()).test(q) && /(iot|landslide|jarvis|shopshield)/.test(q)) {
      const hit = pr.find(x => q.includes(x.title.toLowerCase()) || (x.title.toLowerCase().includes('jarvis') && q.includes('jarvis')) || (x.title.toLowerCase().includes('iot') && q.includes('iot')));
      if (hit) return `${hit.title}: ${hit.description} Status: ${hit.status}. Technologies: ${(hit.technologies || []).join(', ')}.`;
    }
    if (/(hi|hello|hey)\b/.test(q)) return `Hello! Ask me about his skills, projects, education or contact details.`;
    return "I don't have that information in this portfolio. You can ask Vivekanandhan directly at " + p.email + '.';
  };

  const sendText = raw => {
    const text = raw.trim();
    if (!text || busy) return;
    setMessages(m => [...m, { from: 'user', text }]);
    setInput('');
    setBusy(true);
    window.setTimeout(() => {
      setMessages(m => [...m, { from: 'bot', text: answer(text) }]);
      setBusy(false);
    }, 450);
  };

  const send = e => {
    e.preventDefault();
    sendText(input);
  };

  const quick = ['Who is Vivekanandhan?', 'What are his skills?', 'His projects?', 'How to contact him?', 'Certificates?'];

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        className="btn-glow fixed bottom-5 right-5 z-[80] grid h-14 w-14 place-items-center rounded-full bg-teal text-white"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>

      {open && (
        <div className="glass fixed bottom-24 right-5 z-[80] flex h-[min(520px,72svh)] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl" role="dialog" aria-label="Portfolio assistant">
          <header className="flex items-center gap-3 border-b border-teal/15 bg-teal/10 px-5 py-3.5">
            <span className="grid h-9 w-9 place-items-center rounded-full bg-teal text-white"><Bot size={18} aria-hidden /></span>
            <div>
              <p className="font-display text-sm font-bold text-white">Vivek Assistant</p>
              <p className="text-[11px] text-muted">Answers from this portfolio only</p>
            </div>
          </header>

          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((m, i) => (
              <div key={i} className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${m.from === 'user' ? 'ml-auto bg-teal text-white rounded-br-sm' : 'bg-white/5 text-soft rounded-bl-sm border border-teal/15'}`}>
                {m.text}
              </div>
            ))}
            {busy && <div className="w-fit rounded-2xl rounded-bl-sm border border-teal/15 bg-white/5 px-3.5 py-2.5 text-sm text-muted">Thinking…</div>}
            <div ref={bottomRef} />
          </div>

          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {quick.map(q => (
              <button key={q} type="button" onClick={() => sendText(q)} className="rounded-full border border-teal/30 px-2.5 py-1 text-[11px] text-soft transition hover:border-gold hover:text-gold">{q}</button>
            ))}
          </div>

          <form onSubmit={send} className="flex items-center gap-2 border-t border-teal/15 px-3 py-3">
            <input value={input} onChange={e => setInput(e.target.value)} placeholder="Ask about skills, projects…" aria-label="Message the assistant" className="field !rounded-full !py-2.5" />
            <button type="submit" aria-label="Send message" className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-teal text-white transition hover:bg-teal-bright"><Send size={16} /></button>
          </form>
        </div>
      )}
    </>
  );
}
