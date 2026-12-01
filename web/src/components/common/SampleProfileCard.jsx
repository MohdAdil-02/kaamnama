import { useState } from 'react';
import { BadgeCheck, BookOpen, FileText, MapPin } from 'lucide-react';

export default function SampleProfileCard() {
  const [receipt, setReceipt] = useState(false);
  return (
    <section className="record-stage" aria-label="Explore a sample work record">
      <div className="record-switch" aria-label="Preview type" role="group">
        <button type="button" aria-pressed={!receipt} onClick={() => setReceipt(false)}><BookOpen size={16} />Profile</button>
        <button type="button" aria-pressed={receipt} onClick={() => setReceipt(true)}><FileText size={16} />Receipt</button>
      </div>
      <article className="record-paper" aria-live="polite">
        <header className="flex items-center justify-between border-b border-line pb-4">
          <span className="font-mono text-xs uppercase tracking-widest">Sample {receipt ? 'receipt' : 'profile'}</span>
          <BadgeCheck size={24} className="text-primary" aria-hidden="true" />
        </header>
        <div className="my-6">
          <h2 className="font-serif text-3xl">{receipt ? 'Switchboard repair' : 'Rajesh Kumar'}</h2>
          <p className="mt-2 flex items-center gap-2 text-sm text-ink-muted"><MapPin size={15} />{receipt ? 'Rajesh Kumar · Electrician' : 'Electrician · Mau, UP'}</p>
        </div>
        {receipt ? <div className="border-y border-dashed border-line py-5">
          <p className="text-sm text-ink-muted">Job amount</p><p className="text-3xl font-semibold">₹450</p>
        </div> : <dl className="grid grid-cols-2 gap-3 border-y border-dashed border-line py-5">
          {[[47, 'Verified jobs'], [12, 'Repeat customers']].map(([n, label]) => <div key={label}><dt className="text-sm text-ink-muted">{label}</dt><dd className="text-3xl font-semibold">{n}</dd></div>)}
        </dl>}
        <p className="mt-5 flex items-center gap-2 text-sm font-medium text-primary"><BadgeCheck size={18}/>{receipt ? 'Confirmed by customer' : '38 payment-linked jobs'}</p>
      </article>
    </section>
  );
}
