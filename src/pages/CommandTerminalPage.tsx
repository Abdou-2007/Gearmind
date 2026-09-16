import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getConnectedObdDriver } from '@/lib/obd/obdSession';
import { isSafeReadOnlyCommand, normalizeCommand, validateReadOnlyCommand } from '@/lib/obd/commandPolicy';

interface Entry { command: string; response: string; at: string; }

export default function CommandTerminalPage() {
  const navigate = useNavigate();
  const [command, setCommand] = useState('010C');
  const [history, setHistory] = useState<Entry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runCommand() {
    setError(null);
    let safeCommand: string;
    try { safeCommand = validateReadOnlyCommand(command); } catch (err) { setError((err as Error).message); return; }
    setBusy(true);
    try {
      const response = await getConnectedObdDriver().sendCommand(safeCommand);
      setHistory((items) => [{ command: safeCommand, response, at: new Date().toISOString() }, ...items].slice(0, 50));
      setCommand(safeCommand);
    } catch (err) { setError((err as Error).message); }
    finally { setBusy(false); }
  }

  const normalized = normalizeCommand(command);
  return <main className="mx-auto min-h-screen max-w-3xl bg-slate-950 p-6 text-slate-100">
    <button onClick={() => navigate(-1)} className="text-sm text-slate-300">← Back</button>
    <h1 className="mt-6 text-3xl font-bold">OBD command terminal</h1>
    <p className="mt-2 text-sm text-slate-400">Read-only standard OBD-II requests. ECU resets, clearing, coding, adaptations, and service routines are blocked.</p>
    <div className="mt-6 flex gap-2">
      <input value={command} onChange={(event) => setCommand(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') void runCommand(); }} className="min-w-0 flex-1 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3 font-mono uppercase" aria-label="OBD command" />
      <button disabled={busy || !isSafeReadOnlyCommand(normalized)} onClick={() => void runCommand()} className="rounded-xl bg-blue-600 px-5 font-bold disabled:opacity-50">{busy ? 'Running…' : 'Run'}</button>
    </div>
    {error && <p className="mt-4 rounded-xl border border-red-500/30 bg-red-950/40 p-4 text-sm text-red-200">{error}</p>}
    <section className="mt-6 space-y-3">
      {history.length === 0 ? <p className="rounded-xl border border-slate-800 bg-slate-900 p-5 text-sm text-slate-400">No commands run yet.</p> : history.map((entry, index) => <article key={`${entry.at}-${index}`} className="rounded-xl border border-slate-800 bg-slate-900 p-4"><div className="flex justify-between gap-3"><code className="text-blue-300">{entry.command}</code><time className="text-xs text-slate-500">{new Date(entry.at).toLocaleTimeString()}</time></div><pre className="mt-3 whitespace-pre-wrap text-sm text-slate-300">{entry.response || 'No response'}</pre></article>)}
    </section>
  </main>;
}
