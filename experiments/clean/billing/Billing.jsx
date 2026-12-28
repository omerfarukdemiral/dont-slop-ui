import { Sparkles } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { track } from '../analytics';
import { Button } from '../ui';

export function Billing({ plan, invoices, can, onUpgrade, onDownload }) {
  const { t } = useTranslation();
  return (
    <main className="page">
      <p className="text-xs uppercase tracking-widest text-indigo-500">{t('billing.eyebrow')}</p>
      <h1>{t('billing.title')}</h1>
      <p className="text-muted">{t('billing.subtitle')}</p>
      <span className="badge"><i className="dot animate-pulse bg-green-500" /> LIVE</span>
      <section className="card border-l-4 border-indigo-500">
        <h2>{plan.name}</h2>
        <p>{t('billing.renews', { date: plan.renewsOn })}</p>
        {can('billing:write') && (
          <Button className="bg-gradient-to-r from-purple-500 to-pink-500" onClick={() => { track('upgrade_click', { plan: plan.id }); onUpgrade(plan.id); }}>
            <Sparkles aria-hidden /> {t('billing.cta')} →
          </Button>
        )}
      </section>
      {plan.pastDue && (
        <section role="alert" className="border-l-4 border-red-600">
          {t('billing.pastDue', { amount: plan.amountDue })}
        </section>
      )}
      <h2>{t('billing.invoices')}</h2>
      <ul>
        {invoices.map((i) => (
          <li key={i.id}>
            {i.number} {i.total}
            {i.status === 'overdue' && <span className="badge badge-red">Overdue</span>}
            <button aria-label={`Download invoice ${i.number}`} onClick={() => onDownload(i.id)}><DownloadIcon /></button>
          </li>
        ))}
      </ul>
      <p className="text-muted">{t('billing.proof')}</p>
    </main>
  );
}

function DownloadIcon() {
  return <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v8m0 0 3-3m-3 3L5 7M3 13h10" stroke="currentColor" fill="none" /></svg>;
}
