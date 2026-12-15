import { demoApi, isDemoMode } from './demo';

export type Interface = {link: string; protocol: string};
export type Endpoint = {
  endpoint: string; ip: string | null; device: string; interface: string; expected_vlan: number;
  state: 'healthy' | 'warning' | 'failed' | 'unknown'; reason: string;
  checked: string | null; port_checked: string | null; icmp_current: boolean; port_current: boolean;
  port_error?: string | null;
  icmp: {sent?: number; received?: number; loss_pct?: number; rtt_ms?: number | null};
  port: Partial<Interface> & {admin?: string | null; vlan?: number | null; mode?: string | null};
};
export type Device = {
  device: string; ip: string; role: string; state: string; observed: string | null;
  data: {facts?: Record<string, string>; interfaces?: Record<string, Interface>;
    hsrp?: Record<string, string>; vlans?: string; drift?: boolean | null; collected?: boolean;
    backup?: number | null; baseline_error?: string};
};
export type Evidence = {cause: string; expected: unknown; actual: unknown; confidence: string; action: string | null};
export type Incident = {
  id: number; device: string; kind: string; port: string; severity: string; status: string;
  opened: string; last_seen: string; resolved: string | null; verified?: string | null; method?: string | null; evidence: Evidence; evidence_hash: string;
};
export type JobTask = {task: string; status: string; device?: string; message?: string; changed?: boolean};
export type JobProgress = {time: string; phase: string; detail: JobTask};
export type Job = {
  id: number; device: string; kind: string; status: string; created: string; started: string | null;
  finished: string | null; incident: number | null; result?: Record<string, unknown>; progress?: JobProgress[];
};
export type Backup = {id: number; device: string; created: string; sha256: string; reason: string};
export type Event = {id: number; device: string | null; incident: number | null; severity: string | null; time: string; event: string; detail: unknown};
export type State = {devices: Device[]; incidents: Incident[]; jobs: Job[]; backups: Backup[]; events: Event[];
  poll_seconds: number; endpoints: Endpoint[]};

export async function api<T>(path: string, options?: RequestInit): Promise<T> {
  if (isDemoMode) return demoApi<T>(path, options);
  const response = await fetch('/api' + path, {
    ...options, headers: {'Content-Type': 'application/json', ...options?.headers}
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(typeof body.detail === 'string' ? body.detail : `Request failed (${response.status})`);
  }
  return response.json() as Promise<T>;
}

export const post = (body: unknown) => ({method: 'POST', body: JSON.stringify(body)});
export const date = (value: string | null) => value ? new Date(value).toLocaleString() : 'Unknown';
export const label = (value: string) => value.replaceAll('_', ' ').replace(/^./, char => char.toUpperCase());
export const show = (value: unknown) => typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : JSON.stringify(value, null, 2);
