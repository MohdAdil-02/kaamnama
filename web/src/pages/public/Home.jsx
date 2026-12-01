import { Link } from 'react-router-dom';
import { FileCheck2, ShieldCheck, Repeat, QrCode, Smartphone, MessageCircle, Search, ArrowUpRight } from 'lucide-react';

import SampleProfileCard from '../../components/common/SampleProfileCard';
import TierLadder from '../../components/receipt/TierLadder';
import usePageTitle from '../../hooks/usePageTitle';
import useT from '../../hooks/useT';
import { FEATURES } from '../../utils/constants';

const steps = [
  { icon: Smartphone, title: 'Log the job', text: 'Add the work, amount, a photo and your customer’s phone number.' },
  { icon: MessageCircle, title: 'Customer confirms', text: 'They open a WhatsApp link, enter an OTP and rate the work. No app install.' },
  { icon: QrCode, title: 'Share your record', text: 'Your profile link and QR code show verified work to every new customer.' },
];

export default function Home() {
  usePageTitle('');
  const { t } = useT();
  return (
    <>
      <section className="border-b border-line bg-canvas">
        <div className="container-page grid items-center gap-12 py-10 lg:grid-cols-2 lg:py-16">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">काम + नामा · a written record of work done</p>
            <h1 className="hero-heading">{t('hero.title', 'Your work, on record.')}</h1>
            <p className="mt-5 max-w-xl text-lg text-ink-muted">{t('hero.sub', "Turn completed jobs into customer-confirmed receipts. Share your work history with the next person who hires you.")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/register" className="action-link">{t('hero.cta1', 'Get started')}<ArrowUpRight size={18} /></Link>
              {FEATURES.directory && <Link to="/directory" className="action-link secondary">{t('hero.cta2', 'Find verified workers')}</Link>}
            </div>
            <p className="mt-4 text-sm text-ink-muted">Free for workers. Customers never install anything.</p>
          </div>
          <SampleProfileCard />
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="container-page py-16">
          <h2 className="mb-10 text-center">How it works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {steps.map(({ icon: Icon, title, text }, i) => (
              <div key={title} className="text-center">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-white"><Icon size={22} /></div>
                <h3>{i + 1}. {title}</h3><p className="mx-auto mt-1 max-w-xs text-sm text-ink-muted">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-16">
        <h2 className="mb-2 text-center">How your work is verified</h2>
        <p className="mx-auto mb-10 max-w-2xl text-center text-ink-muted">Every receipt carries a verification tier. Only confirmed work counts, and a returning customer counts the most.</p>
        <TierLadder />
        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          {[{ icon: FileCheck2, t: 'Customer-confirmed', d: 'Workers cannot certify their own jobs.' }, { icon: Repeat, t: 'Repeat customers', d: 'See how often customers return for another job.' }, { icon: ShieldCheck, t: 'You own your history', d: 'It stays with you across platforms, cities and employers.' }].map(({ icon: Icon, t: tt, d }) => (
            <div key={tt} className="flex gap-3"><Icon className="mt-0.5 shrink-0 text-primary" size={20} /><div><p className="font-semibold">{tt}</p><p className="text-sm text-ink-muted">{d}</p></div></div>
          ))}
        </div>
      </section>

      {FEATURES.directory && (
        <section className="border-t border-line bg-white">
          <div className="container-page flex flex-col items-center gap-4 py-14 text-center">
            <Search className="text-primary" />
            <h2>Looking to hire?</h2>
            <p className="max-w-xl text-ink-muted">Browse trustworthy workers near you, check their verified record, then call or WhatsApp them directly. No middleman and no commission.</p>
            <Link to="/directory" className="action-link secondary">Open the verified directory</Link>
          </div>
        </section>
      )}
    </>
  );
}
