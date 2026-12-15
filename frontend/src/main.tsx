import { useCallback, useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, Archive, ArrowDownToLine, Bell, ChartNoAxesCombined, ChevronLeft, ChevronRight,
  CircleAlert, Clock, GitCompare, LayoutDashboard, ListFilter, LogOut, Menu, Moon, Network, Play, RefreshCw,
  SearchCheck, Server, Settings, ShieldCheck, Sun, Terminal, Wifi, Presentation, Waves, X } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Topology } from './topology';
import { BrandMark, NetworkArtwork } from './identity';
import { JobPipeline } from './pipeline';
import { api, post, date, label, show, type Backup, type Device, type Endpoint, type Event, type Incident, type Job, type State } from './types';
import { isDemoMode, demoNotice, demoLocked, backupDownload, incidentDownload } from './demo';
import './style.css';
import './premium.css';

const pages = [
  ['Overview', LayoutDashboard], ['Live Network Topology', Network], ['Device Management', Server],
  ['Incident Center', CircleAlert], ['Root Cause Analysis', SearchCheck], ['Configuration Drift', GitCompare],
  ['Backup Center', Archive], ['Automation Center', Terminal], ['Recovery Center', ShieldCheck],
  ['Black Box Timeline', Clock], ['Analytics and Reports', ChartNoAxesCombined], ['Settings', Settings],
] as const;
const descriptions = [
  'Device health, active incidents, and the latest automation activity.',
  'Explore the lab and open a device to inspect collected interface state.',
  'Inspect inventory, IOS facts, interfaces, and configuration history.',
  'Review detected incidents, acknowledge evidence, and record resolution.',
  'Compare observed symptoms with expected configuration.',
  'Compare a captured running configuration against the approved baseline.',
  'Review and download integrity-checked configuration versions.',
  'Run allowlisted collection jobs and inspect Ansible task results.',
  'Review evidence, approve endpoint changes, and record independent verification.',
  'Trace observations, approvals, execution, and verification in time order.',
  'Review recorded operational metrics and export incident evidence.',
  'Configure collection cadence, appearance, and explanation language.',
];
const mn = [
  'Төхөөрөмжийн төлөв, идэвхтэй доголдол болон автоматжуулалтын гүйцэтгэлийг харуулна.',
  'Сүлжээний төхөөрөмжийг сонгож интерфейсийн төлөвийг харна.',
  'Төхөөрөмж, IOS мэдээлэл болон тохиргооны түүхийг харна.',
  'Илэрсэн доголдлыг шалгаж, баталгаажуулалт болон шийдвэрийг бүртгэнэ.',
  'Бодит төлөвийг батлагдсан тохиргоотой харьцуулна.',
  'Ажиллаж буй тохиргоог батлагдсан суурь хувилбартай харьцуулна.',
  'Хэшээр баталгаажуулсан нөөц файлуудыг харна.',
  'Ansible цуглуулалт ажиллуулж үр дүнг шалгана.',
  'Өөрчлөлтийг зөвшөөрч, холболтыг тусад нь шалгана.',
  'Үйл явдлын дараалал болон баталгаажуулалтын үр дүнг харна.',
  'Бүртгэгдсэн хэмжилт болон тайланг харна.',
  'Цуглуулалтын давтамж, харагдах байдал болон хэлийг тохируулна.',
];
const mnCause: Record<string, string> = {
  admin_down: 'Интерфейсийн тохиргоонд shutdown байгаа эсвэл IOS удирдлагаар хаасан төлөвийг мэдээлэв.',
  link_down: 'Холболт тасарсан. Кабель, зэргэлдээ төхөөрөмж болон төгсгөлийн төхөөрөмжийг шалгана.',
  vlan_mismatch: 'Портын VLAN батлагдсан суурь тохиргооноос зөрсөн.',
  vlan_unavailable: 'Хэлтсийн VLAN байхгүй эсвэл идэвхгүй байна.',
  config_drift: 'Ажиллаж буй тохиргоо батлагдсан суурь хувилбараас зөрсөн.',
  unreachable: 'Автоматжуулалтын серверээс SSH холболтын хүсэлтийн хугацаа дууссан.',
  automation_failure: 'Ansible мэдээлэл цуглуулах ажиллагаа амжилтгүй болсон.',
  hsrp_change: 'IOS дээр HSRP төлөв өөрчлөгдсөн.',
  backup_failure: 'Нөөц файлыг үүсгэж эсвэл шалгаж чадсангүй.',
  recovery_failure: 'Сэргээх ажиллагаа баталгаажиж дуусаагүй.',
};
const slug = (value: string) => value.toLowerCase().replaceAll(' ', '-');
const activePage = () => Math.max(pages.findIndex(([name]) => slug(name) === location.hash.slice(1)), 0);

function Badge({value}: {value: string}) {
  return <span className={`badge ${slug(value)}`}><i/>{label(value)}</span>;
}
function Empty({children = 'No records collected.'}: {children?: ReactNode}) {
  return <div className="empty"><span className="empty-icon"><Activity size={19}/></span><span>{children}</span></div>;
}
function Panel({title, children, action}: {title: string; children: ReactNode; action?: ReactNode}) {
  return <section className="panel"><div className="panel-head"><h2>{title}</h2>{action}</div>{children}</section>;
}
function Table({headers, rows}: {headers: string[]; rows: ReactNode[][]}) {
  return rows.length ? <div className="table-scroll"><table><thead><tr>{headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((row, i) => <tr key={i}>{row.map((cell, n) => <td key={n}>{cell}</td>)}</tr>)}</tbody></table></div> : <Empty/>;
}
function Events({events}: {events: Event[]}) {
  return <Table headers={['Time', 'Event', 'Device', 'Incident', 'Severity', 'Evidence']}
    rows={events.map(e => [date(e.time),
      e.detail && typeof e.detail === 'object' && 'endpoint' in e.detail && typeof e.detail.endpoint === 'string'
        ? `${e.event} · ${e.detail.endpoint}` : e.event, e.device ?? 'System', e.incident ?? '—',
      e.severity ? <Badge value={e.severity}/> : '—', <details><summary>View</summary><pre>{show(e.detail)}</pre></details>])}/>;
}
function Jobs({jobs, details}: {jobs: Job[]; details: (id: number) => void}) {
  return <Table headers={['Job', 'Operation', 'Target', 'Status', 'Queued', 'Details']}
    rows={jobs.map(j => [`#${j.id}`, label(j.kind), j.device, <Badge value={j.status}/>, date(j.created),
      <button className="quiet" onClick={() => details(j.id)}>Open job <ChevronRight size={14}/></button>])}/>;
}
function Bars({data, category}: {data: {count: number; [key: string]: string | number}[]; category: string}) {
  return data.length && data.some(d => d.count) ? <div className="chart"><ResponsiveContainer>
    <BarChart data={data} margin={{left: -18, right: 12, top: 12}}>
      <CartesianGrid vertical={false} stroke="var(--line)" strokeDasharray="4 5"/>
      <XAxis dataKey={category} tick={{fill: 'var(--muted)', fontSize: 11}} axisLine={false} tickLine={false}/>
      <YAxis allowDecimals={false} tick={{fill: 'var(--muted)', fontSize: 11}} axisLine={false} tickLine={false}/>
      <Tooltip contentStyle={{background: 'var(--surface)', borderColor: 'var(--line)', color: 'var(--text)'}}/>
      <Bar dataKey="count" name="Count" fill="var(--cyan)" radius={[5, 5, 0, 0]} maxBarSize={46}
        isAnimationActive={false}/>
    </BarChart></ResponsiveContainer></div> : <Empty>No recorded events for this chart.</Empty>;
}
function DevicePicker({devices, value, set, all}: {devices: Device[]; value: string; set: (s: string) => void; all?: boolean}) {
  return <select aria-label="Device" value={value} onChange={e => set(e.target.value)}>
    {all && <option value="all">All managed devices</option>}
    {devices.map(d => <option key={d.device} value={d.device}>{d.device}</option>)}
  </select>;
}

function UnifiedDiff({lines}: {lines: string[]}) {
  let before = 0;
  let after = 0;
  return <div className="diff-table" tabIndex={0} aria-label="Unified configuration diff">
    {lines.map((line, index) => {
      const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)(?:,\d+)? @@/.exec(line);
      if (hunk) {
        before = Number(hunk[1]);
        after = Number(hunk[2]);
        return <div className="diff-hunk" key={index}>{line}</div>;
      }
      if (index < 2) return <div className="diff-file" key={index}>{line}</div>;
      const removed = line.startsWith('-');
      const added = line.startsWith('+');
      return <div className={`diff-line ${added ? 'added' : removed ? 'removed' : ''}`} key={index}>
        <span>{added ? '' : before++}</span><span>{removed ? '' : after++}</span>
        <span>{line[0]}</span><code>{line.slice(1)}</code>
      </div>;
    })}
  </div>;
}
function Drift({devices, backups, device, set}: {devices: Device[]; backups: Backup[]; device: string; set: (s: string) => void}) {
  const [version, setVersion] = useState('');
  const [outcome, setOutcome] = useState<{baseline: string; observed: string; diff: string[]; time: string} | null>(null);
  const [message, setMessage] = useState('');
  const latest = backups.find(b => b.device === device)?.id;
  useEffect(() => {
    let live = true;
    setOutcome(null); setMessage('');
    api<NonNullable<typeof outcome>>(`/drift/${device}${version ? '?backup=' + version : ''}`)
      .then(value => {if (live) setOutcome(value);}).catch(error => {if (live) setMessage(error.message);});
    return () => {live = false;};
  }, [device, version, latest]);
  return <><div className="toolbar"><DevicePicker devices={devices} value={device} set={value => {set(value); setVersion('');}}/>
    <select aria-label="Configuration version" value={version} onChange={e => setVersion(e.target.value)}>
      <option value="">Latest capture</option>{backups.filter(b => b.device === device).map(b =>
        <option key={b.id} value={b.id}>#{b.id} · {date(b.created)}</option>)}
    </select></div>
    {outcome ? <><Panel title={`Configuration difference · ${date(outcome.time)}`}>
      {outcome.diff.length ? <UnifiedDiff lines={outcome.diff}/> :
        <Empty>The capture matches the normalized baseline.</Empty>}</Panel>
      <div className="two"><Panel title="Approved baseline"><pre>{outcome.baseline}</pre></Panel>
      <Panel title="Observed configuration"><pre>{outcome.observed}</pre></Panel></div></> : <Panel title="Configuration difference"><Empty>{message || 'Loading…'}</Empty></Panel>}
  </>;
}

function Timeline({devices}: {devices: Device[]}) {
  const [events, setEvents] = useState<Event[]>([]);
  const [device, setDevice] = useState('all');
  const [severity, setSeverity] = useState('');
  const [incident, setIncident] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [error, setError] = useState('');
  const load = useCallback((before?: number) => {
    const params = new URLSearchParams();
    if (device !== 'all') params.set('device', device);
    if (severity) params.set('severity', severity);
    if (incident) params.set('incident', incident);
    if (start) params.set('start', new Date(start).toISOString());
    if (end) params.set('end', new Date(end).toISOString());
    if (before) params.set('before', String(before));
    setError('');
    api<Event[]>('/timeline?' + params).then(setEvents).catch(e => setError(e.message));
  }, [device, severity, incident, start, end]);
  useEffect(() => {load();}, [load]);
  return <><div className="toolbar"><ListFilter size={18}/><DevicePicker devices={devices} value={device} set={setDevice} all/>
    <select aria-label="Severity" value={severity} onChange={e => setSeverity(e.target.value)}>
      <option value="">All severities</option>{['critical', 'high', 'medium'].map(s => <option key={s}>{s}</option>)}
    </select>
    <input type="number" min="1" placeholder="Incident ID" aria-label="Incident ID" value={incident} onChange={e => setIncident(e.target.value)}/>
    <label>From <input type="datetime-local" value={start} onChange={e => setStart(e.target.value)}/></label>
    <label>Through <input type="datetime-local" value={end} onChange={e => setEnd(e.target.value)}/></label>
    <button onClick={() => load()}><RefreshCw size={16}/> Refresh</button></div>
    <Panel title="Event ledger" action={events.length === 200 && <button onClick={() => load(events[199].id)}>Older events</button>}>
      {error ? <Empty>{error}</Empty> : <Events events={events}/>}</Panel></>;
}

type Metrics = { frequency: {day: string; count: number}[]; reliability: {device: string; collections: number; successful: number}[];
  automation: {status: string; count: number}[]; recovery: {incident: number; device: string; seconds: number}[];
  config_history: Event[]; mttr_seconds: number | null; verified_incidents: number;
  detection_delay: {seconds: number | null; samples: number};
  manual_comparison: {kind: string; method: string; samples: number; seconds: number}[] };
function Analytics() {
  const [data, setData] = useState<Metrics | null>(null);
  const [error, setError] = useState('');
  useEffect(() => {api<Metrics>('/analytics').then(setData).catch(e => setError(e.message));}, []);
  if (!data) return <Empty>{error || 'Loading analytics…'}</Empty>;
  const succeeded = data.automation.find(row => row.status === 'succeeded')?.count ?? 0;
  const failed = data.automation.find(row => row.status === 'failed')?.count ?? 0;
  return <>
    <div className="toolbar"><a className="button" {...incidentDownload()}><ArrowDownToLine size={16}/> Incident CSV</a>
      <button onClick={() => window.print()}>Print report</button></div>
    <div className="metric-grid">
      <Metric title="Verified MTTR" value={data.mttr_seconds === null ? 'Unknown' : data.mttr_seconds.toFixed(1) + ' s'} icon={<Clock/>} hint={`${data.verified_incidents} independently verified incidents`}/>
      <Metric title="Automation success rate" value={succeeded + failed ? (succeeded * 100 / (failed + succeeded)).toFixed(1) + '%' : 'Unknown'} icon={<Terminal/>} hint={`${succeeded + failed} completed jobs`}/>
      <Metric title="Detection delay" value={data.detection_delay.seconds == null ? 'Not collected' :
        data.detection_delay.seconds.toFixed(1) + ' s'} icon={<Activity/>}
        hint={data.detection_delay.samples + ' independently timed incidents'}/>
      <Metric title="Manual vs. automated" value={new Set(data.manual_comparison.map(row => row.method)).size}
        icon={<GitCompare/>} hint="Recovery methods with verified samples"/>
    </div>
    <div className="two"><Panel title="Incident frequency"><Bars data={data.frequency} category="day"/></Panel>
      <Panel title="Collection reliability"><Table headers={['Device', 'Successful', 'Attempts']}
        rows={data.reliability.map(r => [r.device, r.successful, r.collections])}/></Panel></div>
    <Panel title="Recovery job duration"><Table headers={['Incident', 'Device', 'Runtime']}
      rows={data.recovery.map(r => [r.incident, r.device, r.seconds.toFixed(1) + ' s'])}/></Panel>
    <Panel title="Verified recovery by incident type and method"><Table headers={['Incident type', 'Method', 'Samples', 'Mean time from detection']}
      rows={data.manual_comparison.map(r => [label(r.kind), label(r.method), r.samples, r.seconds.toFixed(1) + ' s'])}/></Panel>
    <Panel title="Configuration change history"><Events events={data.config_history}/></Panel>
  </>;
}

function Metric({title, value, icon, hint, tone = 'cyan'}: {title: string; value: string | number; icon: ReactNode; hint: string; tone?: string}) {
  return <div className={`metric panel metric-${tone}`}><div><div className="metric-label">{title}</div>
    <strong key={value}>{value}</strong></div><span className="metric-icon">{icon}</span><small>{hint}</small></div>;
}
function Gauge({value, name, detail}: {value: number | null; name: string; detail: string}) {
  return <div className="gauge">
    <div className="gauge-ring" aria-label={value === null ? 'Unknown' : `${value}%`}>
      <svg aria-hidden="true" viewBox="0 0 112 112"><circle cx="56" cy="56" r="46"/>
        {value !== null && <circle className="gauge-value" cx="56" cy="56" r="46" pathLength="100"
          strokeDasharray={`${value} 100`} transform="rotate(-90 56 56)"/>}</svg>
      <strong>{value === null ? '—' : `${value}%`}</strong>
    </div>
    <div><h3>{name}</h3><p>{detail}</p></div>
  </div>;
}
function Overview({state, navigate, details, select, openIncident, motion}: {state: State; navigate: (n: number) => void;
  details: (id: number) => void; select: (device: Device) => void; openIncident: (i: Incident) => void; motion: boolean}) {
  const active = state.incidents.filter(i => i.status !== 'resolved');
  const count = (status: string) => state.devices.filter(d => d.state === status).length;
  const drift = state.devices.filter(d => d.data.drift === true).length;
  const driftCount = state.devices.filter(d => d.data.drift != null).length;
  const telemetry = state.devices.filter(d => d.data.collected ?? Object.keys(d.data.interfaces ?? {}).length > 0).length;
  const actual = state.devices.length;
  const completed = state.jobs.filter(job => ['succeeded', 'failed'].includes(job.status));
  const successful = completed.filter(job => job.status === 'succeeded').length;
  const pct = (count: number, total: number) => total ? Math.round(100 * count / total) : null;
  const duration = state.jobs.filter(j => j.kind === 'recover' && j.status === 'succeeded' && j.started && j.finished)
    .map(j => (Date.parse(j.finished!) - Date.parse(j.started!)) / 1000);
  return <>
    <div className="metric-grid">
      <Metric title="Managed devices" value={actual} icon={<Server/>} hint={`${telemetry} with configuration telemetry`}/>
      <Metric title="Management reachable" value={actual > count('unknown') ? count('reachable') : 'Unknown'}
        icon={<Wifi/>} hint={`${count('unreachable')} unreachable · ${count('unknown')} unknown`} tone="green"/>
      <Metric title="Active incidents" value={active.length} icon={<CircleAlert/>} hint={`${state.incidents.length - active.length} resolved`} tone="coral"/>
      <Metric title="Configuration drift" value={driftCount ? drift : 'Unknown'} icon={<GitCompare/>} hint={`${driftCount} of ${actual} compared`} tone="amber"/>
    </div>
    <div className="overview-grid">
      <div className="overview-map"><Topology devices={state.devices} endpoints={state.endpoints} incidents={state.incidents} select={select}
        openIncident={openIncident} motion={motion} preview/>
        <button className="overview-expand" onClick={() => navigate(1)}>Open topology <ChevronRight size={15}/></button></div>
      <div className="overview-side"><Panel title="Device availability">
        <Gauge value={count('unknown') ? null : pct(count('reachable'), actual)} name="Management SSH"
          detail={`${count('reachable')} reachable · ${telemetry} with collected configuration`}/>
        <div className="availability-tiles">{state.devices.map(d => <button key={d.device}
          title={`${d.device}: ${label(d.state)} · ${date(d.observed)}`} onClick={() => select(d)}><Badge value={d.state}/><strong>{d.device}</strong></button>)}</div>
      </Panel>
      <Panel title="Active incident severity"><Bars category="severity" data={['Critical', 'High', 'Medium'].map(severity =>
        ({severity, count: active.filter(i => i.severity === severity.toLowerCase()).length}))}/></Panel></div>
    </div>
    <div className="three">
      <Panel title="Configuration coverage"><Gauge value={pct(driftCount, actual)} name="Baseline comparisons"
        detail={driftCount ? `${drift} drifted · ${driftCount - drift} matched · ${actual - driftCount} unknown` : 'No current comparisons'}/></Panel>
      <Panel title="Automation success"><Gauge value={pct(successful, completed.length)} name="Recent completed jobs"
        detail={`${successful} successful of ${completed.length} completed jobs in view`}/></Panel>
      <Panel title="Recovery performance"><div className="recovery-performance"><ShieldCheck size={28}/>
        <strong>{duration.length ? `${duration[0].toFixed(1)} s` : 'Unknown'}</strong><small>Latest IOS-verified recovery duration</small></div></Panel>
    </div>
    <Panel title="Device health" action={<button className="quiet" onClick={() => navigate(2)}>Manage devices <ChevronRight size={15}/></button>}>
      <Table headers={['Device', 'Management IP', 'Reachability', 'Interfaces up', 'HSRP', 'Backup']} rows={state.devices.map(d => {
        const interfaces = Object.values(d.data.interfaces ?? {});
        return [<strong>{d.device}</strong>, d.ip, <Badge value={d.state}/>, interfaces.length ?
          `${interfaces.filter(s => s.link === 'up' && s.protocol === 'up').length}/${interfaces.length}` : 'Unknown',
          Object.values(d.data.hsrp ?? {}).map(label).join(' / ') || 'Unknown',
          state.backups.some(b => b.device === d.device) ? 'Captured' : 'Unknown'];
      })}/></Panel>
    <Panel title="Recent automation" action={<button className="quiet" onClick={() => navigate(7)}>View jobs <ChevronRight size={15}/></button>}>
      <Jobs jobs={state.jobs.slice(0, 6)} details={details}/></Panel>
    <Panel title="Recent network events" action={<button className="quiet" onClick={() => navigate(9)}>View timeline <ChevronRight size={15}/></button>}>
      <Events events={state.events}/></Panel>
  </>;
}

function IncidentDetail({incident, mnEnabled, act}: {incident: Incident; mnEnabled: boolean;
  act: (i: Incident, action: string, note?: string, observedAt?: string) => void}) {
  const [note, setNote] = useState('');
  const [confirm, setConfirm] = useState(false);
  const [onset, setOnset] = useState('');
  const [onsetNote, setOnsetNote] = useState('');
  return <div className="inset incident-report">
    <div className="toolbar"><Badge value={incident.severity}/><Badge value={incident.status}/><span>{incident.device} {incident.port}</span></div>
    <p>Detected {date(incident.opened)} · Latest observation {date(incident.last_seen)}</p>
    <h3>Possible root cause</h3><p>{mnEnabled ? mnCause[incident.kind] ?? incident.evidence.cause : incident.evidence.cause}</p>
    <p>{incident.evidence.confidence}</p>
    <div className="two"><div><h3>Expected</h3><pre>{show(incident.evidence.expected)}</pre></div>
      <div><h3>Observed</h3><pre>{show(incident.evidence.actual)}</pre></div></div>
    <h3>Recommended action</h3>
    <p>{incident.evidence.action === 'enable' ? 'Restore the approved enabled state on this endpoint port.' :
      incident.evidence.action === 'vlan' ? 'Restore the approved access VLAN on this endpoint port.' :
      'Review the associated collection, interface, and timeline evidence before making changes.'}</p>
    {!isDemoMode && incident.status !== 'resolved' && <><label className="field">Operator notes<textarea value={note} onChange={e => setNote(e.target.value)}
      placeholder={incident.status === 'verifying' ? 'Record the endpoint, ping target, and observed outcome' : 'Record supporting observations'}/></label>
      <div className="toolbar">
        {incident.status === 'open' && <button onClick={() => act(incident, 'acknowledge', note)}>Acknowledge</button>}
        {incident.evidence.action && incident.status !== 'verifying' && <button className="primary" onClick={() => setConfirm(!confirm)}>Review approval</button>}
        {incident.status === 'verifying' && <button className="primary" disabled={!note.trim()} onClick={() => act(incident, 'verify', note)}>Record successful endpoint check</button>}
        {incident.status !== 'verifying' && <button disabled={!note.trim()} onClick={() =>
          act(incident, 'verify_manual', note)}>Record verified manual recovery</button>}
        <button disabled={!note.trim()} onClick={() => act(incident, 'resolve', note)}>Close with note</button>
      </div>
      {confirm && <div className="approval"><strong>Approve {incident.evidence.action} on {incident.device} {incident.port}?</strong>
        <p>The job will capture a backup, recheck the approved port state, apply the scoped change, and verify IOS state.</p>
        <button className="primary" onClick={() => {setConfirm(false); act(incident, 'approve', note);}}>Approve and queue</button>
        <button onClick={() => setConfirm(false)}>Cancel</button></div>}</>}
    {!isDemoMode && <details className="onset"><summary>Record independently observed onset</summary>
      <label className="field">Onset time <input type="datetime-local" value={onset} onChange={e => setOnset(e.target.value)}/></label>
      <label className="field">Supporting evidence <input value={onsetNote} onChange={e => setOnsetNote(e.target.value)}/></label>
      <button disabled={!onset || !onsetNote.trim()} onClick={() =>
        act(incident, 'record_onset', onsetNote, new Date(onset).toISOString())}>Save onset</button>
    </details>}
    {isDemoMode && <p className="demo-inline">{demoLocked}</p>}
    <button className="quiet" onClick={() => window.print()}>Print incident report</button>
  </div>;
}
function IncidentList({incidents, select}: {incidents: Incident[]; select: (id: number) => void}) {
  return <Table headers={['Incident', 'Device', 'Interface', 'Severity', 'Status', 'Detected']}
    rows={incidents.map(i => [<button className="quiet" onClick={() => select(i.id)}>#{i.id} {label(i.kind)}</button>, i.device,
      i.port || '—', <Badge value={i.severity}/>, <Badge value={i.status}/>, date(i.opened)])}/>;
}
function DeviceDetail({device, backups, incidents, run, drift}: {device: Device; backups: Backup[]; incidents: Incident[];
  run: (kind: string, id: string) => void; drift: () => void}) {
  return <div className="inset"><p>{device.role} · {device.ip} · {date(device.observed)}</p>
    <div className="toolbar"><Badge value={device.state}/><button disabled={isDemoMode} title={isDemoMode ? demoLocked : undefined} onClick={() => run('collect', device.device)}>Collect now</button>
      <button disabled={isDemoMode} title={isDemoMode ? demoLocked : undefined} onClick={() => run('backup', device.device)}>Create backup</button><button onClick={drift}>Compare configuration</button></div>
    <h3>IOS facts</h3>{Object.keys(device.data.facts ?? {}).length ? <pre>{show(device.data.facts)}</pre> : <p>Unknown</p>}
    <h3>Interfaces</h3><Table headers={['Interface', 'Link', 'Protocol']} rows={Object.entries(device.data.interfaces ?? {})
      .map(([name, s]) => [name, <Badge value={s.link}/>, <Badge value={s.protocol}/>])}/>
    <h3>HSRP</h3>{Object.keys(device.data.hsrp ?? {}).length ? <pre>{show(device.data.hsrp)}</pre> : <p>Not collected</p>}
    <h3>VLAN verification</h3><pre>{device.data.vlans || 'Not collected'}</pre>
    <h3>Recent incidents</h3><Table headers={['Incident', 'Type', 'Status']} rows={incidents.slice(0, 8).map(i => [i.id, label(i.kind), <Badge value={i.status}/>])}/>
    <h3>Configuration history</h3><Table headers={['Version', 'Captured', 'File']} rows={backups.slice(0, 10).map(b =>
      [`#${b.id}`, date(b.created), <a {...backupDownload(b.id)}>Download</a>])}/>
  </div>;
}

function App() {
  const [state, setState] = useState<State | null>(null);
  const [auth, setAuth] = useState<boolean | null>(null);
  const [page, setPage] = useState(activePage);
  const [theme, setTheme] = useState(localStorage.getItem('nbb-theme') || 'dark');
  const [presenting, setPresenting] = useState(false);
  const [animations, setAnimations] = useState(localStorage.getItem('nbb-motion') !== 'off');
  const [reducedMotion, setReducedMotion] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [mnEnabled, setMn] = useState(localStorage.getItem('nbb-lang') === 'mn');
  const [collapsed, setCollapsed] = useState(false);
  const [notifications, setNotifications] = useState(false);
  const [live, setLive] = useState(false);
  const [endpointUpdates, setEndpointUpdates] = useState<Endpoint[] | null>(null);
  const [target, setTarget] = useState('all');
  const [device, setDevice] = useState('SW1');
  const [selectedDevice, setSelectedDevice] = useState('');
  const [incident, setIncident] = useState<number | null>(null);
  const [job, setJob] = useState<Job | null>(null);
  const [notice, setNotice] = useState<{message: string; error?: boolean} | null>(null);
  const [interval, setInterval] = useState('');
  const [token, setToken] = useState('');
  const refresh = useCallback(async () => {
    try {
      setState(await api<State>('/state')); setAuth(true);
    } catch (error) {
      const message = (error as Error).message;
      if (message.includes('authentication required')) setAuth(false);
      else setNotice({message, error: true});
    }
  }, []);
  useEffect(() => {void refresh();}, [refresh]);
  useEffect(() => {
    const change = () => {setPage(activePage()); setNotifications(false); setJob(null);
      if (activePage() !== 1) setPresenting(false);
    };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('nbb-theme', theme);
  }, [theme]);
  useEffect(() => {localStorage.setItem('nbb-lang', mnEnabled ? 'mn' : 'en');}, [mnEnabled]);
  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReducedMotion(preference.matches);
    preference.addEventListener('change', change);
    return () => preference.removeEventListener('change', change);
  }, []);
  const motion = animations && !reducedMotion;
  useEffect(() => {
    document.documentElement.dataset.motion = motion ? 'on' : 'off';
    localStorage.setItem('nbb-motion', animations ? 'on' : 'off');
  }, [animations, motion]);
  useEffect(() => {
    const dismiss = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      if (selectedDevice) setSelectedDevice('');
      else if (job && page !== 7) setJob(null);
      else if (notifications) setNotifications(false);
      else if (presenting && !document.fullscreenElement) setPresenting(false);
    };
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [selectedDevice, job, page, notifications, presenting]);
  const streamJob = job && ['queued', 'running'].includes(job.status) ? job.id : null;
  useEffect(() => {
    if (streamJob === null) return;
    let disposed = false;
    let requestInFlight = false;
    const timer = window.setInterval(async () => {
      if (requestInFlight) return;
      requestInFlight = true;
      try {
        const update = await api<Job>(`/jobs/${streamJob}`);
        if (!disposed) setJob(current => current?.id === streamJob ? update : current);
      } catch {
        // Preserve the last visible output while reconnecting.
      } finally { requestInFlight = false; }
    }, 1100);
    return () => {disposed = true; window.clearInterval(timer);};
  }, [streamJob]);
  useEffect(() => {
    if (!auth || isDemoMode) return;
    let socket: WebSocket;
    let retry: number;
    let stopped = false;
    const connect = () => {
      socket = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}/api/live`);
      socket.onmessage = ({data}) => {
        const update = JSON.parse(data) as {endpoints?: Endpoint[]};
        if (Array.isArray(update.endpoints)) setEndpointUpdates(update.endpoints);
        setLive(true); void refresh();
      };
      socket.onclose = () => {
        setLive(false); setEndpointUpdates(null);
        if (!stopped) retry = window.setTimeout(connect, 4000);
      };
    };
    connect();
    return () => {stopped = true; window.clearTimeout(retry); socket.close();};
  }, [auth, refresh]);
  const navigate = (index: number) => {location.hash = slug(pages[index][0]);};
  const operate = async (path: string, options: RequestInit, success: string) => {
    if (isDemoMode) {setNotice({message: demoLocked}); return;}
    try {await api(path, options); setNotice(success ? {message: success} : null); await refresh();}
    catch (e) {setNotice({message: (e as Error).message, error: true});}
  };
  const act = (i: Incident, action: string, note = '', observedAt?: string) => void operate(`/incidents/${i.id}/actions`,
    post({action, note, evidence_hash: i.evidence_hash, observed_at: observedAt}),
    action === 'approve' ? 'Recovery approved and queued.' : 'Incident updated.');
  const details = useCallback((id: number) => {
    api<Job>('/jobs/' + id).then(setJob).catch(e => setNotice({message: e.message, error: true}));
  }, []);
  const run = async (kind: string, selected: string) => {
    if (isDemoMode) {setNotice({message: demoLocked}); return;}
    try {
      const {jobs} = await api<{jobs: number[]}>('/jobs', post({kind, device: selected}));
      setNotice({message: page === 7 ? 'Collection queued.' : 'Job queued. Follow progress in Automation Center.'});
      if (page === 7 && jobs.length) details(jobs[0]);
      await refresh();
    } catch (error) {
      setNotice({message: (error as Error).message, error: true});
    }
  };
  const latestJob = state?.jobs[0]?.id;
  useEffect(() => {
    if (page === 7 && latestJob !== undefined && !job) details(latestJob);
  }, [page, latestJob, job, details]);
  const login = async (event: FormEvent) => {
    event.preventDefault();
    await operate('/session', post({token}), '');
    setToken('');
  };
  const themeToggle = () => setTheme(theme === 'dark' ? 'light' : 'dark');
  if (auth === null) return <div className="splash"><div className="loading-panel" aria-label="Loading operations console">
    <div className="skeleton"/><div className="skeleton"/><div className="skeleton"/></div>{notice && <p>{notice.message}</p>}
    {notice && <button onClick={() => void refresh()}>Retry</button>}</div>;
  if (!auth || !state) return <div className="splash"><NetworkArtwork/><form className="panel login" onSubmit={login}>
    <div className="brand-icon"><BrandMark/></div><h1>Network Black Box</h1><p>Enter the operator token to open the operations console.</p>
    <label className="field">Operator token<input required type="password" autoComplete="off" value={token} onChange={e => setToken(e.target.value)}/></label>
    {notice?.error && <p className="removed">{notice.message}</p>}<button className="primary" type="submit">Sign in</button></form></div>;
  const selected = state.devices.find(d => d.device === selectedDevice);
  const openIncident = state.incidents.find(i => i.id === incident);
  const select = (d: Device) => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setSelectedDevice(d.device);
  };
  const openFromTopology = (item: Incident) => {
    if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    setIncident(item.id); navigate(4);
  };
  const lastAttempt = state.devices.map(item => item.observed).filter(Boolean).sort().at(-1) ?? null;
  const lastCollection = state.devices.filter(item => item.data.collected).map(item => item.observed).filter(Boolean).sort().at(-1) ?? null;
  const name = pages[page][0];
  let body: ReactNode;
  switch (page) {
    case 0: body = <Overview state={{...state, endpoints: endpointUpdates ?? state.endpoints ?? []}} navigate={navigate} details={details} select={select}
      openIncident={openFromTopology} motion={motion}/>; break;
    case 1: body = <Topology devices={state.devices} endpoints={endpointUpdates ?? state.endpoints ?? []} incidents={state.incidents} select={select}
      openIncident={openFromTopology} motion={motion} presenting={presenting}/>; break;
    case 2: body = <Panel title="Managed inventory"><Table headers={['Device', 'Role', 'Management IP', 'Reachability', 'Last observation']}
      rows={state.devices.map(d => [<button className="quiet" onClick={() => select(d)}>{d.device} <ChevronRight size={14}/></button>,
        d.role, d.ip, <Badge value={d.state}/>, date(d.observed)])}/></Panel>; break;
    case 3:
    case 4:
    case 8: {
      const list = page === 8 ? state.incidents.filter(i => i.evidence.action || i.status === 'verifying') : state.incidents;
      body = <><Panel title={page === 8 ? 'Recovery candidates' : 'Incident register'}><IncidentList incidents={list} select={setIncident}/></Panel>
        {page === 8 && <Panel title="Recovery jobs"><Jobs jobs={state.jobs.filter(j => j.kind === 'recover')} details={details}/></Panel>}
        {openIncident && list.some(i => i.id === incident) && <Panel title={`Incident #${openIncident.id} · ${label(openIncident.kind)}`}
          action={<button aria-label="Close incident" onClick={() => setIncident(null)}><X size={16}/></button>}>
          <IncidentDetail key={openIncident.id} incident={openIncident} mnEnabled={mnEnabled} act={act}/></Panel>}</>;
      break;
    }
    case 5: body = <Drift devices={state.devices} backups={state.backups} device={device} set={setDevice}/>; break;
    case 6: body = <><div className="toolbar"><DevicePicker devices={state.devices} value={target} set={setTarget} all/>
      <button className="primary" disabled={isDemoMode} title={isDemoMode ? demoLocked : undefined} onClick={() => run('backup', target)}><Archive size={16}/> Capture backup</button></div>
      <Panel title="Configuration versions"><Table headers={['Version', 'Device', 'Captured', 'Reason', 'SHA-256', 'File']}
        rows={state.backups.filter(b => target === 'all' || b.device === target).map(b => [`#${b.id}`, b.device, date(b.created),
          label(b.reason), <code className="hash" title={b.sha256}>{b.sha256}</code>, <a {...backupDownload(b.id)}>Download</a>])}/></Panel></>; break;
    case 7: body = <><div className="toolbar"><DevicePicker devices={state.devices} value={target} set={setTarget} all/>
      <button className="primary" disabled={isDemoMode} title={isDemoMode ? demoLocked : undefined} onClick={() => run('collect', target)}><Play size={16}/> Collect network state</button></div>
      {job && <Panel title={`Job #${job.id} · ${job.device} · ${label(job.kind)}`} action={<Badge value={job.status}/>}>
        <JobPipeline job={job}/></Panel>}
      <Panel title="Recent job history"><Jobs jobs={state.jobs} details={details}/></Panel></>; break;
    case 9: body = <Timeline devices={state.devices}/>; break;
    case 10: body = <Analytics/>; break;
    default: body = <><Panel title="Background collection"><form className="inset toolbar" onSubmit={e => {
      e.preventDefault(); void operate('/settings', post({poll_seconds: Number(interval || state.poll_seconds)}), 'Polling settings saved.');
    }}><label>Interval in seconds <input disabled={isDemoMode} type="number" min="0" max="86400" value={interval || state.poll_seconds}
      onChange={e => setInterval(e.target.value)}/></label><button className="primary" disabled={isDemoMode}>Save interval</button>
      <small>{isDemoMode ? demoLocked : 'Use 0 to disable or 300–86400 seconds to enable polling.'}</small></form></Panel>
      <Panel title="Preferences"><div className="inset toolbar"><button onClick={themeToggle}>Theme · {label(theme)}</button>
        <button aria-pressed={animations} onClick={() => setAnimations(!animations)}>
          <Waves size={16}/> Animations · {motion ? 'On' : reducedMotion && animations ? 'System reduced motion' : 'Off'}</button>
        <button onClick={() => setMn(!mnEnabled)}>Explanations · {mnEnabled ? 'Монгол' : 'English'}</button>
        {isDemoMode ? <a className="button" href="#demo-api" onClick={e => {e.preventDefault(); document.getElementById('demo-api')?.scrollIntoView({behavior: 'smooth'});}}>Demo API reference</a> : <a className="button" href="/docs">API documentation</a>}</div></Panel>
      {isDemoMode && <Panel title="Offline API reference"><div id="demo-api" className="inset">
        <p>The production backend is FastAPI. This static demo reads synthetic local fixtures instead of sending any API requests.</p>
        <Table headers={['Endpoint', 'Demo behavior']} rows={[
          ['GET /api/state', 'Sample network, incidents, jobs and backups'],
          ['GET /api/jobs/:id', 'Illustrative Ansible task log'],
          ['GET /api/drift/:device', 'Sample baseline and captured configuration'],
          ['GET /api/timeline', 'Filterable sample event ledger'],
          ['GET /api/analytics', 'Metrics computed from sample records'],
          ['GET /api/backups/:id', 'Download demo configuration'],
          ['GET /api/reports/incidents.csv', 'Download sample incident CSV'],
          ['POST / DELETE · WebSocket', 'Disabled · no live backend connection'],
        ]}/></div></Panel>}</>;
  }
  return <div className={`shell ${collapsed ? 'collapsed' : ''} ${presenting ? 'presenting' : ''}`}>
    <aside className="sidebar"><div className="brand"><div className="brand-icon"><BrandMark size={25}/></div>
      <div className="brand-text"><strong>NETWORK<br/>BLACK BOX</strong></div></div>
      <nav>{pages.map(([title, Icon], i) => <a key={title} href={'#' + slug(title)} title={title}
        aria-current={i === page ? 'page' : undefined} className={i === page ? 'current' : ''}><Icon size={18}/><span>{title}</span></a>)}</nav>
      <div className="sidebar-foot"><button className="quiet" onClick={() => setCollapsed(!collapsed)} title="Toggle sidebar">
        {collapsed ? <ChevronRight size={18}/> : <ChevronLeft size={18}/>}<span>Collapse sidebar</span></button></div>
    </aside>
    <div className="workspace"><header className="topbar"><div className="bar-title"><button className="icon mobile-toggle" aria-label="Toggle menu" onClick={() => setCollapsed(!collapsed)}><Menu size={19}/></button>
      <span><Activity size={16}/> {presenting ? 'Presentation mode' : name}</span></div>
      <div className="bar-actions"><span className={`connection ${isDemoMode ? 'demo-connection' : live ? 'connected' : ''}`}><i/>{isDemoMode ? 'DEMO · READ ONLY' : live ? 'Live updates' : 'Connecting'}</span>
        <button className="presentation-button" aria-label={presenting ? 'Exit presentation' : 'Presentation'} aria-pressed={presenting} onClick={() => {
          if (!presenting) navigate(1);
          setPresenting(!presenting);
        }}><Presentation size={17}/><span>{presenting ? 'Exit presentation' : 'Presentation'}</span></button>
        <button className="icon" aria-label="Toggle theme" title="Toggle theme" onClick={themeToggle}>{theme === 'dark' ? <Sun size={18}/> : <Moon size={18}/>}</button>
        <button className="icon" aria-label="Notifications" title="Notifications" onClick={() => setNotifications(!notifications)}><Bell size={18}/></button>
        {!isDemoMode && <button className="icon" aria-label="Sign out" title="Sign out" onClick={async () => {await api('/session', {method: 'DELETE'}); setAuth(false); setState(null);}}><LogOut size={18}/></button>}
      </div></header>
      <main>{isDemoMode && <div className="demo-banner" role="note"><ShieldCheck size={16}/><span>{demoNotice}</span></div>}<div className={`page-head ${page === 0 ? 'hero' : ''}`}>
        {page === 0 && <NetworkArtwork/>}
        <div className="page-title"><h1>{page === 0 ? 'Network overview' : name}</h1>
          <p>{mnEnabled ? mn[page] : descriptions[page]}</p></div>
        {page === 0 && <div className="hero-actions"><button className="primary" disabled={isDemoMode} title={isDemoMode ? demoLocked : undefined} onClick={() => run('collect', 'all')}><RefreshCw size={16}/> Collect network state</button>
          <small>{lastCollection ? `Last collection · ${date(lastCollection)}` : `Last attempt · ${date(lastAttempt)}`}</small></div>}</div>
        {notice && <div role={notice.error ? 'alert' : 'status'} className={`notice ${notice.error ? 'error' : ''}`}>{notice.message}
          <button className="icon" aria-label="Dismiss" onClick={() => setNotice(null)}><X size={16}/></button></div>}
        <div key={page} className="page-content">{body}</div>
      </main>
    </div>
    {notifications && <aside className="drawer panel"><div className="panel-head"><h2>Notifications</h2><button aria-label="Close notifications" onClick={() => setNotifications(false)}><X size={16}/></button></div>
      {state.events.length ? state.events.map(e => <div className="notification" key={e.id}><strong>{e.event}</strong><small>{e.device ?? 'System'} · {date(e.time)}</small></div>) : <Empty/>}</aside>}
    {selected && <div className="overlay device-overlay" onClick={() => setSelectedDevice('')}><div role="dialog" aria-modal="true" aria-label="Device information" className="modal panel device-drawer" onClick={e => e.stopPropagation()}>
      <div className="panel-head"><h2>{selected.device} · Device information</h2><button autoFocus aria-label="Close device" onClick={() => setSelectedDevice('')}><X size={16}/></button></div>
      <DeviceDetail device={selected} run={run} backups={state.backups.filter(b => b.device === selected.device)}
        incidents={state.incidents.filter(i => i.device === selected.device)} drift={() => {setDevice(selected.device); setSelectedDevice(''); navigate(5);}}/>
    </div></div>}
    {job && page !== 7 && <div className="overlay" onClick={() => setJob(null)}><div role="dialog" aria-modal="true" aria-label="Job details" className="modal panel" onClick={e => e.stopPropagation()}>
      <div className="panel-head"><h2>Job #{job.id} · {job.device}</h2><button aria-label="Close job" onClick={() => setJob(null)}><X size={16}/></button></div>
      <div className="inset"><div className="toolbar"><Badge value={job.status}/><span>{label(job.kind)}</span><button onClick={() => details(job.id)}><RefreshCw size={16}/> Refresh</button></div>
      <p>Started {date(job.started)} · Finished {date(job.finished)}</p>
      <JobPipeline job={job}/></div>
    </div></div>}
  </div>;
}

createRoot(document.getElementById('root')!).render(<App/>);
