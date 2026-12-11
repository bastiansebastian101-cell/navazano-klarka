'use client';

import { useEffect, useState } from 'react';

// "E-mail zákazníkům": write one message, send yourself a test, then send it to every past customer.
// Every e-mail has an unsubscribe link; unsubscribed people are left out automatically.

type Recipient = { email: string; name: string; manual?: boolean };
type Campaign = { id: number; subject: string; sentCount: number; failedCount: number; createdAt: string };

const TEMPLATES = [
  {
    label: '🎄 Vánoce',
    subject: 'Vánoční kytice s doručením až domů 🎄',
    message:
      'blíží se Vánoce a my už vážeme vánoční kytice. Objednejte do 15:00 a doručíme ji už zítra – po Českých Budějovicích a okolí zdarma.\n\nDěkujeme, že jste u nás už nakoupili. Moc rádi vám zase uděláme radost.',
    buttonText: 'Vybrat vánoční kytici',
  },
  {
    label: '💐 Jen připomenutí',
    subject: '{jmeno}, nechcete zase udělat radost? 💐',
    message:
      'dlouho jsme se neviděli! Máme nové kytice a stále je doručujeme zdarma po Českých Budějovicích a okolí.\n\nStačí si vybrat a my se postaráme o zbytek.',
    buttonText: 'Prohlédnout kytice',
  },
];

export default function AdminEmailsPage() {
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [unsubscribed, setUnsubscribed] = useState(0);
  const [testTo, setTestTo] = useState('');
  const [loaded, setLoaded] = useState(false);
  const [showList, setShowList] = useState(false);
  const [addText, setAddText] = useState('');
  const [adding, setAdding] = useState(false);
  const [addNotice, setAddNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [buttonText, setButtonText] = useState('Prohlédnout kytice');
  const [buttonUrl, setButtonUrl] = useState('https://navazano.cz/katalog');
  const [busy, setBusy] = useState<'test' | 'send' | null>(null);
  const [testedOk, setTestedOk] = useState(false);
  const [notice, setNotice] = useState<{ ok: boolean; text: string } | null>(null);

  const load = async () => {
    const res = await fetch('/api/admin/emails', { cache: 'no-store' });
    if (res.status === 401) {
      window.location.href = '/admin';
      return;
    }
    const data = await res.json();
    setRecipients(data.recipients ?? []);
    setCampaigns(data.campaigns ?? []);
    setUnsubscribed(data.unsubscribed ?? 0);
    setTestTo(data.testTo ?? '');
    setLoaded(true);
  };

  useEffect(() => {
    load();
  }, []);

  // any change to the text means the test has to be sent again
  useEffect(() => setTestedOk(false), [subject, message, buttonText, buttonUrl]);

  const post = (action: 'test' | 'send', extra: Record<string, string> = {}) =>
    fetch('/api/admin/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, subject, message, buttonText, buttonUrl, ...extra }),
    });

  const sendTest = async () => {
    setBusy('test');
    setNotice(null);
    const res = await post('test');
    setBusy(null);
    if (res.ok) {
      setTestedOk(true);
      setNotice({ ok: true, text: `Testovací e-mail odeslán na ${testTo}. Zkontrolujte ho (i složku Spam).` });
    } else setNotice({ ok: false, text: 'Test se nepodařilo odeslat. Zkontrolujte text a zkuste to znovu.' });
  };

  const sendAll = async () => {
    if (!window.confirm(`Opravdu odeslat tento e-mail ${recipients.length} zákazníkům? Nejde to vrátit.`)) return;
    setBusy('send');
    setNotice(null);
    const res = await post('send', { confirm: 'ODESLAT' });
    const data = await res.json().catch(() => ({}));
    setBusy(null);
    if (res.ok) {
      setNotice({ ok: true, text: `✓ Odesláno ${data.sent} zákazníkům${data.failed ? `, ${data.failed} se nepodařilo` : ''}.` });
      setSubject('');
      setMessage('');
      load();
    } else setNotice({ ok: false, text: 'Odeslání se nepodařilo. Nic nebylo odesláno dvakrát – zkuste to znovu později.' });
  };

  const addPeople = async () => {
    setAdding(true);
    setAddNotice(null);
    const res = await fetch('/api/admin/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'add', text: addText }),
    });
    const data = await res.json().catch(() => ({}));
    setAdding(false);
    if (!res.ok) {
      setAddNotice({ ok: false, text: 'Nepodařilo se přidat. Zkuste to znovu.' });
      return;
    }
    const bad: string[] = data.invalid ?? [];
    setAddNotice({
      ok: bad.length === 0,
      text: `✓ Přidáno: ${data.added}${bad.length ? ` · Neplatný e-mail: ${bad.join(', ')}` : ''}`,
    });
    setAddText(bad.join('\n'));
    load();
  };

  const removePerson = async (email: string) => {
    if (!window.confirm(`Odebrat ${email} ze seznamu?`)) return;
    await fetch('/api/admin/emails', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'remove', email }),
    });
    load();
  };

  const applyTemplate = (t: (typeof TEMPLATES)[number]) => {
    setSubject(t.subject);
    setMessage(t.message);
    setButtonText(t.buttonText);
  };

  const input = 'w-full rounded-xl border border-ink-lighter px-3 py-2 text-base outline-none focus:border-brand';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl text-ink">E-mail zákazníkům</h1>
        <p className="mt-1 text-sm text-ink-light">Pošlete připomínku nebo novinku všem, kdo u vás už nakoupili.</p>
      </div>

      <div className="rounded-2xl bg-white p-5 shadow-card">
        {!loaded ? (
          <p className="text-sm text-ink-light">Načítám…</p>
        ) : (
          <>
            <p className="text-ink">
              Dostane ho <strong className="text-brand">{recipients.length}</strong> zákazníků
              {unsubscribed > 0 && <span className="text-sm text-ink-light"> · {unsubscribed} se odhlásilo (nedostanou ho)</span>}
            </p>
            <button onClick={() => setShowList((v) => !v)} className="mt-1 text-sm text-brand underline">
              {showList ? 'Skrýt seznam' : 'Zobrazit seznam'}
            </button>
            {showList && (
              <ul className="mt-3 max-h-64 overflow-y-auto rounded-xl border border-ink-lighter/30 text-sm">
                {recipients.map((r) => (
                  <li key={r.email} className="flex justify-between gap-3 border-b border-ink-lighter/20 px-3 py-1.5 last:border-0">
                    <span className="text-ink">{r.name}</span>
                    <span className="flex min-w-0 items-center gap-2">
                      <span className="truncate text-ink-light">{r.email}</span>
                      {r.manual && (
                        <button onClick={() => removePerson(r.email)} className="shrink-0 text-xs text-red-600 hover:underline" aria-label={`Odebrat ${r.email}`}>
                          ✕
                        </button>
                      )}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-5 border-t border-ink-lighter/30 pt-4">
              <p className="text-sm font-medium text-ink">➕ Přidat lidi do seznamu</p>
              <p className="text-xs text-ink-light">
                Jeden člověk na řádek: <code>Jana Nováková, jana@email.cz</code> nebo jen <code>jana@email.cz</code>. Přidávejte jen lidi, kteří s
                e-maily od vás souhlasí.
              </p>
              <textarea
                value={addText}
                onChange={(e) => setAddText(e.target.value)}
                rows={3}
                className="mt-2 w-full rounded-xl border border-ink-lighter px-3 py-2 text-base outline-none focus:border-brand"
                placeholder={'Jana Nováková, jana@email.cz\npetr@email.cz'}
              />
              {addNotice && (
                <p className={`mt-2 rounded-xl px-3 py-2 text-sm ${addNotice.ok ? 'bg-sage-light text-ink' : 'bg-red-50 text-red-700'}`}>{addNotice.text}</p>
              )}
              <button
                onClick={addPeople}
                disabled={!addText.trim() || adding}
                className="mt-2 rounded-full bg-brand px-5 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {adding ? 'Přidávám…' : 'Přidat'}
              </button>
            </div>
          </>
        )}
      </div>

      <div className="space-y-4 rounded-2xl bg-white p-5 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-light">Hotová šablona:</span>
          {TEMPLATES.map((t) => (
            <button key={t.label} onClick={() => applyTemplate(t)} className="rounded-full bg-brand-light px-3 py-1 text-sm text-ink hover:bg-brand-light/70">
              {t.label}
            </button>
          ))}
        </div>

        <label className="block">
          <span className="text-sm font-medium text-ink">Předmět</span>
          <input value={subject} onChange={(e) => setSubject(e.target.value)} maxLength={150} className={input} placeholder="Vánoční kytice s doručením až domů 🎄" />
        </label>

        <label className="block">
          <span className="text-sm font-medium text-ink">Text e-mailu</span>
          <span className="block text-xs text-ink-light">
            Začíná automaticky „Dobrý den, <em>jméno</em>,“ a končí podpisem Klára. Napište <code>{'{jmeno}'}</code> pro křestní jméno zákazníka.
          </span>
          <textarea value={message} onChange={(e) => setMessage(e.target.value)} rows={7} maxLength={5000} className={`${input} mt-1`} />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <span className="text-sm font-medium text-ink">Text tlačítka (nepovinné)</span>
            <input value={buttonText} onChange={(e) => setButtonText(e.target.value)} maxLength={60} className={input} />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-ink">Odkaz tlačítka</span>
            <input value={buttonUrl} onChange={(e) => setButtonUrl(e.target.value)} maxLength={500} className={input} />
          </label>
        </div>

        {notice && <p className={`rounded-xl px-3 py-2 text-sm ${notice.ok ? 'bg-sage-light text-ink' : 'bg-red-50 text-red-700'}`}>{notice.text}</p>}

        <div className="flex flex-wrap gap-3">
          <button
            onClick={sendTest}
            disabled={!subject.trim() || !message.trim() || busy !== null}
            className="rounded-full border border-brand px-5 py-2.5 font-semibold text-brand disabled:opacity-50"
          >
            {busy === 'test' ? 'Odesílám…' : `1. Poslat test mně${testTo ? ` (${testTo})` : ''}`}
          </button>
          <button
            onClick={sendAll}
            disabled={!testedOk || busy !== null || recipients.length === 0}
            title={testedOk ? '' : 'Nejdřív si pošlete test'}
            className="rounded-full bg-brand px-5 py-2.5 font-semibold text-white disabled:opacity-50"
          >
            {busy === 'send' ? 'Odesílám…' : `2. Odeslat všem (${recipients.length})`}
          </button>
        </div>
        {!testedOk && <p className="text-xs text-ink-light">Tlačítko „Odeslat všem“ se odemkne, až si pošlete test.</p>}
      </div>

      {campaigns.length > 0 && (
        <div className="rounded-2xl bg-white p-5 shadow-card">
          <h2 className="mb-2 font-semibold text-ink">Odeslané e-maily</h2>
          <ul className="divide-y divide-ink-lighter/20 text-sm">
            {campaigns.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 py-2">
                <span className="text-ink">{c.subject}</span>
                <span className="text-ink-light">
                  {new Date(c.createdAt).toLocaleString('cs-CZ', { day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })} ·{' '}
                  {c.sentCount} odesláno{c.failedCount ? ` · ${c.failedCount} chyba` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
