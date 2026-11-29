'use client';

import { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { formatCzk } from '@/lib/format';
import type { PartnerWithStats } from '@/lib/partners';

const SITE = 'https://navazano.cz';

export default function AdminPartnersPage() {
  const { t } = useLanguage();
  const [partners, setPartners] = useState<PartnerWithStats[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [code, setCode] = useState('');
  const [discount, setDiscount] = useState('10');
  const [commission, setCommission] = useState('10');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    const res = await fetch('/api/admin/partners');
    const data = await res.json().catch(() => ({}));
    setPartners(data.partners ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  // Suggest a code from the partner's name, e.g. "Petra Nováková" -> "PETRA10".
  const suggestCode = (value: string) => {
    const base = value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, ' ')
      .trim()
      .split(' ')[0]
      ?.slice(0, 20);
    return base ? `${base}${discount || ''}` : '';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    const res = await fetch('/api/admin/partners', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        partnerName: name,
        partnerContact: contact,
        code,
        discountPercent: parseInt(discount, 10),
        commissionPercent: parseInt(commission, 10),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setSaving(false);
    if (!res.ok) {
      setError(
        data.error === 'code_taken'
          ? t.admin.partnerErrorTaken
          : data.error === 'invalid_code'
            ? t.admin.partnerErrorCode
            : t.admin.partnerErrorGeneric
      );
      return;
    }
    setName('');
    setContact('');
    setCode('');
    setShowForm(false);
    load();
  };

  const patch = async (id: string, body: Record<string, unknown>) => {
    await fetch(`/api/admin/partners/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    load();
  };

  const copyLink = async (p: PartnerWithStats) => {
    try {
      await navigator.clipboard.writeText(`${SITE}/?kod=${p.code}`);
      setCopiedId(p.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch {
      // clipboard blocked - the link is visible to copy by hand
    }
  };

  const inputClass = 'w-full border border-ink-lighter/30 rounded-lg px-4 py-2.5';

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h1 className="font-display text-2xl text-ink">{t.admin.partners}</h1>
        <button
          onClick={() => setShowForm((v) => !v)}
          className="bg-brand hover:bg-brand-hover text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
        >
          {t.admin.partnerAdd}
        </button>
      </div>
      <p className="text-sm text-ink-light mb-6">{t.admin.partnersIntro}</p>

      {showForm && (
        <form onSubmit={handleSave} className="bg-white rounded-xl shadow-card p-5 mb-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-sm text-ink-light mb-1">{t.admin.partnerName}</label>
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (!code || code === suggestCode(name)) setCode(suggestCode(e.target.value));
                }}
                className={inputClass}
              />
            </div>
            <div>
              <label className="block text-sm text-ink-light mb-1">{t.admin.partnerContact}</label>
              <input value={contact} onChange={(e) => setContact(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-sm text-ink-light mb-1">{t.admin.partnerCode}</label>
              <input
                required
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
                className={`${inputClass} font-mono`}
              />
            </div>
            <div>
              <label className="block text-sm text-ink-light mb-1">{t.admin.partnerDiscount}</label>
              <input type="number" min={1} max={50} required value={discount} onChange={(e) => setDiscount(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className="block text-sm text-ink-light mb-1">{t.admin.partnerCommission}</label>
              <input type="number" min={0} max={50} required value={commission} onChange={(e) => setCommission(e.target.value)} className={inputClass} />
            </div>
          </div>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button
            type="submit"
            disabled={saving}
            className="bg-brand hover:bg-brand-hover disabled:opacity-60 text-white text-sm font-semibold px-5 py-2.5 rounded-full transition-colors"
          >
            {t.admin.partnerSave}
          </button>
        </form>
      )}

      {loading ? null : partners.length === 0 ? (
        <p className="text-ink-light">{t.admin.partnerNone}</p>
      ) : (
        <div className="space-y-3">
          {partners.map((p) => (
            <div key={p.id} className={`bg-white rounded-xl shadow-card p-5 ${p.active ? '' : 'opacity-60'}`}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-ink">
                    {p.partnerName} {!p.active && <span className="text-xs text-red-500">({t.admin.partnerOff})</span>}
                  </p>
                  {p.partnerContact && <p className="text-xs text-ink-lighter">{p.partnerContact}</p>}
                  <p className="mt-1 text-sm">
                    <span className="font-mono font-semibold text-brand">{p.code}</span>
                    <span className="text-ink-light">
                      {' '}
                      · −{p.discountValue}% · {t.admin.partnerCommission.replace(' (%)', '')} {p.commissionPercent ?? 0}%
                    </span>
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-ink-lighter">{t.admin.partnerOwed}</p>
                  <p className="text-xl font-semibold text-ink">{formatCzk(p.owedCzk)}</p>
                </div>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div>
                  <p className="text-xs text-ink-lighter">{t.admin.partnerOrders}</p>
                  <p className="font-medium text-ink">
                    {p.deliveredOrders}
                    {p.pendingOrders > 0 && (
                      <span className="text-xs text-ink-lighter"> (+{p.pendingOrders} {t.admin.partnerPending})</span>
                    )}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-lighter">{t.admin.partnerSales}</p>
                  <p className="font-medium text-ink">{formatCzk(p.salesCzk)}</p>
                </div>
                <div>
                  <p className="text-xs text-ink-lighter">{t.admin.partnerEarned}</p>
                  <p className="font-medium text-ink">{formatCzk(p.earnedCzk)}</p>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
                <span className="text-xs text-ink-lighter">{t.admin.partnerLink}:</span>
                <code className="text-xs bg-sage-light rounded px-2 py-1 break-all">{`${SITE}/?kod=${p.code}`}</code>
                <button onClick={() => copyLink(p)} className="text-brand hover:text-brand-hover text-xs font-semibold">
                  {copiedId === p.id ? t.admin.partnerCopied : t.admin.partnerCopy}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap gap-4 text-sm">
                {p.owedCzk > 0 && (
                  <button
                    onClick={() => {
                      if (confirm(`${t.admin.partnerMarkPaidConfirm} ${formatCzk(p.owedCzk)}?`)) patch(p.id, { markPaid: true });
                    }}
                    className="text-sage-dark hover:text-sage font-semibold"
                  >
                    {t.admin.partnerMarkPaid}
                  </button>
                )}
                <button onClick={() => patch(p.id, { active: !p.active })} className="text-ink-light hover:text-red-600">
                  {p.active ? t.admin.partnerDeactivate : t.admin.partnerActivate}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
