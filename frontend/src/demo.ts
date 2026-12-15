/// <reference types="vite/client" />
import fixture from './demo-data';
import type { State, Event, Job, Incident } from './types';

// GitHub Pages is static. Default local and lab deployments continue to use the real API.
// An explicit demo build also supports preview and custom Pages domains.
export const isDemoMode = import.meta.env.MODE === 'demo' ||
  (typeof location !== 'undefined' && location.hostname.endsWith('.github.io'));
export const demoNotice = 'Synthetic demonstration data · Read-only · Not connected to GNS3, IOS or Ansible';
export const demoLocked = 'Read-only demo: no network changes or Ansible jobs are executed.';

const state: State = fixture.state;
const timeline: Event[] = fixture.timeline;
const configs: Record<string, string> = fixture.configs;
const drifts: Record<string, {baseline: string; observed: string; diff: string[]; time: string; backup: number}> = fixture.drifts;
const elapsed = (start: string, end: string) => (Date.parse(end) - Date.parse(start)) / 1000;
function analytics() {
  const verified = state.incidents.filter(i => i.verified);
  const duration = (i: Incident) => elapsed(i.opened, i.verified!);
  const frequency = [...new Set(state.incidents.map(i => i.opened.slice(0, 10)))].sort()
    .map(day => ({day, count: state.incidents.filter(i => i.opened.startsWith(day)).length}));
  const reliability = state.devices.map(d => {
    const jobs = state.jobs.filter(j => j.device === d.device && ['poll', 'collect', 'backup'].includes(j.kind));
    return {device: d.device, collections: jobs.length, successful: jobs.filter(j => j.status === 'succeeded').length};
  });
  const groups = new Map<string, {kind: string; method: string; samples: number; seconds: number}>();
  for (const i of verified) {
    if (!i.method) continue;
    const key = i.kind + ':' + i.method;
    const g = groups.get(key) ?? {kind: i.kind, method: i.method, samples: 0, seconds: 0};
    g.samples++; g.seconds += duration(i); groups.set(key, g);
  }
  return {
    frequency, reliability,
    automation: ['succeeded', 'failed'].map(status => ({status, count: state.jobs.filter(j => j.status === status).length})),
    recovery: state.jobs.filter(j => j.kind === 'recover' && j.status === 'succeeded' && j.started && j.finished)
      .map(j => ({incident: j.incident, device: j.device, seconds: elapsed(j.started!, j.finished!)})),
    config_history: timeline.filter(e => e.event === 'Configuration changed' || (e.event === 'Detected' && (e.detail as {kind?: string}).kind === 'config_drift')),
    mttr_seconds: verified.length ? verified.reduce((sum, i) => sum + duration(i), 0) / verified.length : null,
    verified_incidents: verified.length,
    detection_delay: {seconds: null, samples: 0},
    manual_comparison: [...groups.values()].map(g => ({...g, seconds: g.seconds / g.samples})),
  };
}
export async function demoApi<T>(path: string, options?: RequestInit): Promise<T> {
  if ((options?.method ?? 'GET').toUpperCase() !== 'GET') throw new Error(demoLocked);
  const url = new URL(path, 'https://demo.invalid');
  const p = url.searchParams;
  let result: unknown;
  if (url.pathname === '/state') result = state;
  else if (url.pathname === '/analytics') result = analytics();
  else if (url.pathname === '/timeline') {
    result = timeline.filter(e =>
      (!p.get('device') || e.device === p.get('device')) &&
      (!p.get('incident') || e.incident === Number(p.get('incident'))) &&
      (!p.get('severity') || e.severity === p.get('severity')) &&
      (!p.get('start') || Date.parse(e.time) >= Date.parse(p.get('start')!)) &&
      (!p.get('end') || Date.parse(e.time) <= Date.parse(p.get('end')!)) &&
      (!p.get('before') || e.id < Number(p.get('before')))).slice(0, 200);
  } else if (/^\/jobs\/\d+$/.test(url.pathname)) {
    result = state.jobs.find(j => j.id === Number(url.pathname.split('/')[2])) as Job | undefined;
  } else if (/^\/drift\/[^/]+$/.test(url.pathname)) {
    const device = decodeURIComponent(url.pathname.split('/')[2]);
    const backup = state.backups.find(b => b.device === device && (!p.get('backup') || b.id === Number(p.get('backup'))));
    result = backup ? drifts[String(backup.id)] : undefined;
  }
  if (result === undefined) throw new Error('No matching demo record.');
  return structuredClone(result) as T;
}
const fileData = (mime: string, value: string) => 'data:' + mime + ';charset=utf-8,' + encodeURIComponent(value);
export function backupDownload(id: number) {
  return isDemoMode
    ? {href: fileData('text/plain', configs[String(id)] ?? ''), download: 'DEMO-backup-' + id + '.cfg'}
    : {href: '/api/backups/' + id};
}
export function incidentDownload() {
  if (!isDemoMode) return {href: '/api/reports/incidents.csv'};
  const columns = ['id', 'device', 'kind', 'port', 'severity', 'status', 'opened', 'last_seen', 'resolved', 'verified', 'method'] as const;
  const csv = (value: unknown) => '"' + String(value ?? '').replaceAll('"', '""') + '"';
  const rows = [['data_source', ...columns].map(csv).join(','),
    ...state.incidents.map(i => ['SYNTHETIC DEMO', ...columns.map(c => i[c])].map(csv).join(','))];
  return {href: fileData('text/csv', rows.join('\r\n') + '\r\n'), download: 'DEMO-incidents.csv'};
}
