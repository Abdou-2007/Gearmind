import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCustomPidStore } from '@/store/useCustomPidStore';
import { isSafeReadOnlyCommand, validateReadOnlyCommand } from '@/lib/obd/commandPolicy';
import type { CustomPidDefinition } from '@/types/scan';

const EMPTY = { name: '', pid: '', command: '', responseHeader: '', unit: '', formula: 'A' };

export default function CustomPidPage() {
  const navigate = useNavigate();
  const { definitions, add, update, remove } = useCustomPidStore();
  const [form, setForm] = useState(EMPTY);
  const [editing, setEditing] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const set = (key: keyof typeof EMPTY, value: string) => setForm((current) => ({ ...current, [key]: value }));

  function save() {
    setError(null);
    try {
      const command = validateReadOnlyCommand(form.command);
      const header = form.responseHeader.trim().split(/\s+/).filter(Boolean).map((value) => Number.parseInt(value, 16));
      if (!form.name.trim() || !/^[0-9A-F]{2,4}$/i.test(form.pid) || header.some((value) => !Number.isInteger(value) || value < 0 || value > 255) || header.length === 0) throw new Error('Name, PID, and a valid hexadecimal response header are required.');
      const definition = { name: form.name.trim(), pid: form.pid.toUpperCase(), command, responseHeader: header, unit: form.unit.trim(), formula: form.formula.trim() };
      if (editing) update({ ...definition, id: editing }); else add(definition);
      setForm(EMPTY); setEditing(null);
    } catch (err) { setError((err as Error).message); }
  }

  function edit(definition: CustomPidDefinition) {
    setEditing(definition.id);
    setForm({ name: definition.name, pid: definition.pid, command: definition.command, responseHeader: definition.responseHeader.map((value) => value.toString(16).padStart(2, '0').toUpperCase()).join(' '), unit: definition.unit, formula: definition.formula });
  }

  return <main className="mx-auto min-h-screen max-w-3xl bg-slate-950 p-6 text-slate-100">
    <button onClick={() => navigate(-1)} className="text-sm text-slate-300">← Back</button>
    <h1 className="mt-6 text-3xl font-bold">Custom sensors</h1>
    <p className="mt-2 text-sm text-slate-400">Define read-only PID sensors. A/B/C/D represent response data bytes after the configured response header.</p>
    <div className="mt-6 grid gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:grid-cols-2">
      {([['name','Name'],['pid','PID'],['command','Command'],['responseHeader','Response header'],['unit','Unit'],['formula','Formula']] as const).map(([key, label]) => <label key={key} className="text-sm text-slate-300">{label}<input value={form[key]} onChange={(event) => set(key, event.target.value)} placeholder={key === 'formula' ? '(A * 256 + B) / 4' : key === 'responseHeader' ? '62 10' : ''} className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 font-mono" /></label>)}
      <p className="text-xs text-slate-500 sm:col-span-2">Examples: command <code>2210</code>, header <code>62 10</code>, formula <code>A * 0.4</code>. Commands that write to an ECU are rejected.</p>
      {error && <p className="text-sm text-red-300 sm:col-span-2">{error}</p>}
      <button onClick={save} disabled={!isSafeReadOnlyCommand(form.command)} className="rounded-lg bg-blue-600 px-4 py-3 font-bold disabled:opacity-50 sm:col-span-2">{editing ? 'Update sensor' : 'Save sensor'}</button>
    </div>
    <section className="mt-6 space-y-3">{definitions.length === 0 ? <p className="rounded-xl border border-slate-800 p-5 text-sm text-slate-400">No custom sensors saved.</p> : definitions.map((definition) => <article key={definition.id} className="flex items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-900 p-4"><div><h2 className="font-bold">{definition.name}</h2><p className="text-sm text-slate-400">{definition.command} · {definition.formula} {definition.unit}</p></div><div className="flex gap-2"><button onClick={() => edit(definition)} className="rounded-lg border border-slate-700 px-3 py-2 text-sm">Edit</button><button onClick={() => remove(definition.id)} className="rounded-lg border border-red-900 px-3 py-2 text-sm text-red-300">Delete</button></div></article>)}</section>
  </main>;
}
