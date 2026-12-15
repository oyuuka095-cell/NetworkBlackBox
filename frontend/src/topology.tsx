import { useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  Background, BaseEdge, EdgeLabelRenderer, Handle, MiniMap, Position, ReactFlow,
  getBezierPath, useReactFlow, ReactFlowProvider, type Edge, type EdgeProps, type Node, type NodeProps,
} from '@xyflow/react';
import { Activity, ChevronRight, Crosshair, Maximize, Minus, Plus, Radio, ShieldCheck, X } from 'lucide-react';
import '@xyflow/react/dist/style.css';
import { HardwareIcon, type Hardware } from './identity';
import { isDemoMode } from './demo';
import { date, label, type Device, type Endpoint, type Incident, type Interface } from './types';

type Health = 'healthy' | 'failed' | 'warning' | 'unknown';
type Tile = Node<{
  name: string; subtitle: string; health: Health; icon: Hardware;
  hsrp?: [string, string][]; incident?: boolean; recovered?: boolean;
}>;
type Zone = Node<{name: string; vlan: number; subnet: string; department: string}>;
type LabEdge = Edge<{health: Health; from: string; to?: string; packets: boolean; recovered?: boolean}>;
const colors: Record<Health, string> = {healthy: '#24d7a2', failed: '#ff6b86', warning: '#f4b760', unknown: '#667b98'};
const departments = [
  {name: 'Finance', vlan: 10, subnet: '192.168.10.0/24', sw: 'SW1', x: 40, color: 'finance'},
  {name: 'IT', vlan: 20, subnet: '192.168.20.0/24', sw: 'SW2', x: 438, color: 'it'},
  {name: 'HR', vlan: 30, subnet: '192.168.30.0/24', sw: 'SW3', x: 836, color: 'hr'},
];

function TileNode({data}: NodeProps<Tile>) {
  return <div className={`twin-device twin-${data.health} kind-${data.icon} ${data.recovered ? 'verified' : ''}`}>
    <Handle id="top" type="target" position={Position.Top}/>
    <Handle id="left" type="target" position={Position.Left} style={{top: 34}}/>
    <Handle id="right" type="target" position={Position.Right} style={{top: 34}}/>
    <div className="device-glyph"><HardwareIcon kind={data.icon}/></div>
    <div className="twin-device-copy"><strong>{data.name}</strong><small title={data.subtitle}>{data.subtitle}</small></div>
    <i className="twin-status" title={label(data.health)}/>
    {data.incident && <span className="device-marker" title="Active incident"><Radio size={14}/></span>}
    {data.recovered && <span className="device-marker recovered-marker" title="IOS verification passed"><ShieldCheck size={14}/></span>}
    {!!data.hsrp?.length && <div className="hsrp-roles">{data.hsrp.map(([group, state]) =>
      <span key={group} className={`role-${state}`} title={`HSRP ${group}: ${state}`}>
        <i/>{group.split('/').at(-1)} {label(state)}</span>)}</div>}
    <Handle id="bottom" type="source" position={Position.Bottom}/>
    <Handle id="out-left" type="source" position={Position.Bottom} style={{left: '27%'}}/>
    <Handle id="out-right" type="source" position={Position.Bottom} style={{left: '73%'}}/>
  </div>;
}
function ZoneNode({data}: NodeProps<Zone>) {
  return <div className={`department-zone ${data.department}`}>
    <strong>{data.name}</strong><span>VLAN {data.vlan}</span><small>{data.subnet}</small>
  </div>;
}
function TwinEdge(props: EdgeProps<LabEdge>) {
  const {id, data, sourceX, sourceY, targetX, targetY} = props;
  const [path] = getBezierPath({...props, curvature: .22});
  if (!data) return null;
  const style = {'--link-color': colors[data.health]} as CSSProperties;
  const packet = data.packets && data.health === 'healthy';
  const labelPosition = (ratio: number) => ({
    transform: `translate(-50%, -50%) translate(${sourceX + (targetX - sourceX) * ratio}px, ${sourceY + (targetY - sourceY) * ratio}px)`,
  });
  return <>
    <g className={`twin-link link-${data.health} ${data.recovered ? 'link-verified' : ''}`} style={style}>
      <path className="link-halo" d={path}/>
      <BaseEdge id={id} path={path}/>
      {packet && <g className="twin-packets" aria-hidden="true">
        <circle r="3"><animateMotion dur="3.2s" repeatCount="indefinite" path={path}/></circle>
        <circle r="3"><animateMotion dur="3.7s" begin="-.9s" repeatCount="indefinite" path={path} keyPoints="1;0" keyTimes="0;1" calcMode="linear"/></circle>
      </g>}
    </g>
    <EdgeLabelRenderer>
      <span className={`interface-label interface-${data.health}`} style={data.to ?
        {transform: `translate(-50%, -50%) translate(${sourceX}px, ${sourceY + 17}px)`} : labelPosition(.54)}>{data.from}</span>
      {data.to && <span className={`interface-label interface-${data.health}`}
        style={{transform: `translate(-50%, -50%) translate(${targetX + (props.targetPosition === Position.Left ? -30 : 30)}px, ${targetY - 10}px)`}}>
        {data.to}</span>}
    </EdgeLabelRenderer>
  </>;
}
const nodeTypes = {tile: TileNode, zone: ZoneNode};
const edgeTypes = {twin: TwinEdge};

function linkHealth(a?: Interface, b?: Interface): Health {
  if ([a, b].some(item => item?.link === 'down' || item?.link === 'administratively down')) return 'failed';
  if ([a, b].some(item => item?.protocol === 'down' || item?.link === 'reset')) return 'warning';
  return a?.link === 'up' && a.protocol === 'up' && b?.link === 'up' && b.protocol === 'up' ? 'healthy' : 'unknown';
}

const networkKinds = new Set(['admin_down', 'link_down', 'vlan_mismatch', 'vlan_unavailable', 'unreachable']);
const hasPortFault = (item: Incident) => item.kind === 'admin_down' || item.kind === 'link_down' || item.kind === 'vlan_mismatch';

function useGraph(devices: Device[], endpoints: Endpoint[], incidents: Incident[], packets: boolean) {
  return useMemo(() => {
    const byName = Object.fromEntries(devices.map(device => [device.device, device]));
    const endpointByName = Object.fromEntries(endpoints.map(endpoint => [endpoint.endpoint, endpoint]));
    const active = incidents.filter(i => ['open', 'acknowledged'].includes(i.status) && networkKinds.has(i.kind));
    const verified = incidents.filter(i => i.status === 'verifying' || (i.status === 'resolved' && i.method === 'automated' && i.verified));
    const fault = (id: string, port: string, measured: Health) =>
      active.find(i => i.device === id && i.port === port && hasPortFault(i) &&
        (measured === 'failed' || measured === 'warning' ||
          (i.kind === 'vlan_mismatch' && i.last_seen >= (byName[id]?.observed || '')) ||
          (measured === 'unknown' && i.kind === 'admin_down' &&
          Array.isArray(i.evidence.actual) && i.evidence.actual.includes('shutdown') &&
          i.last_seen >= (byName[id]?.observed || ''))));
    const nodes: (Tile | Zone)[] = [];
    const edges: LabEdge[] = [];
    const add = (id: string, name: string, subtitle: string, x: number, y: number, icon: Hardware) => {
      const device = byName[id];
      const incident = incidents.some(i => i.device === id && ['open', 'acknowledged'].includes(i.status));
      const recovered = !active.some(i => i.device === id) && verified.some(i => i.device === id &&
        device?.data.interfaces?.[i.port]?.link === 'up' && device.data.interfaces[i.port].protocol === 'up');
      const health = icon === 'pc' ? endpointByName[id]?.state ?? 'unknown' : device?.state === 'unreachable' ? 'failed' :
        device?.state === 'reachable' && Object.keys(device.data.interfaces ?? {}).length
          ? incident || device.data.drift ? 'warning' : 'healthy' : 'unknown';
      nodes.push({id, type: 'tile', position: {x, y}, data: {name, subtitle, health, icon, incident, recovered,
        hsrp: icon === 'router' ? Object.entries(device?.data.hsrp ?? {}) : undefined}});
    };
    const connect = (source: string, target: string, from: string, to?: string,
      sourcePort?: string, targetPort?: string, sourceHandle = 'bottom', targetHandle = 'top') => {
      const a = sourcePort ? byName[source]?.data.interfaces?.[sourcePort] : undefined;
      const b = targetPort ? byName[target]?.data.interfaces?.[targetPort] : undefined;
      const observed = linkHealth(a, b);
      const portFault = fault(source, sourcePort ?? '', observed) || fault(target, targetPort ?? '', observed);
      const endpointLink = target.startsWith('PC');
      const recovered = endpointLink ? endpointByName[target]?.state === 'healthy' &&
        verified.some(i => i.device === source && i.port === sourcePort) : !portFault && verified.some(i =>
        (i.device === source && i.port === sourcePort && a?.link === 'up' && a.protocol === 'up') ||
        (i.device === target && i.port === targetPort && b?.link === 'up' && b.protocol === 'up'));
      const health = endpointLink ? endpointByName[target]?.state ?? 'unknown' :
        portFault?.kind === 'admin_down' ? 'failed' :
        portFault?.kind === 'vlan_mismatch' && observed === 'healthy' ? 'warning' : observed;
      edges.push({id: `${source}-${target}`, source, target, sourceHandle, targetHandle, type: 'twin',
        data: {from, to, health, packets, recovered}, selectable: false});
    };
    add('ubuntu', 'Ubuntu', '192.168.99.100', 161, 28, 'server');
    add('management', 'Management switch', 'Unmanaged', 530, 123, 'management');
    connect('ubuntu', 'management', 'ens33');
    for (const [index, router] of ['R1', 'R2'].entries()) {
      add(router, router, byName[router]?.ip ?? 'Management IP unknown', index ? 848 : 211, 235, 'router');
      connect('management', router, 'Gi0/0', undefined, undefined, 'GigabitEthernet0/0', index ? 'out-right' : 'out-left');
    }
    for (const [index, department] of departments.entries()) {
      nodes.push({id: `zone-${department.sw}`, type: 'zone', position: {x: department.x, y: 429}, zIndex: -1,
        data: {...department, department: department.color}, selectable: false, focusable: false, draggable: false});
      const sw = department.sw;
      add(sw, sw, byName[sw]?.ip ?? 'Management IP unknown', department.x + 109, 484, 'switch');
      const routerPort = `GigabitEthernet${index + 1}/0`;
      const routeHandle = ['out-left', 'bottom', 'out-right'][index];
      connect('R1', sw, `Gi${index + 1}/0`, 'Et0/0', routerPort, 'Ethernet0/0', routeHandle, 'left');
      connect('R2', sw, `Gi${index + 1}/0`, 'Et0/3', routerPort, 'Ethernet0/3', routeHandle, 'right');
      for (let p = 1; p <= 2; p++) {
        const port = `Ethernet0/${p}`;
        const pc = `PC${index * 2 + p}`;
        add(pc, pc, endpointByName[pc]?.ip ?? 'IP unknown', department.x + (p === 1 ? 19 : 196), 638, 'pc');
        connect(sw, pc, `Et0/${p}`, undefined, port, undefined, p === 1 ? 'out-left' : 'out-right');
      }
    }
    return {nodes, edges, active};
  }, [devices, endpoints, incidents, packets]);
}

export function Topology(props: {
  devices: Device[]; endpoints: Endpoint[]; incidents: Incident[]; select: (device: Device) => void;
  openIncident: (incident: Incident) => void; motion: boolean; preview?: boolean; presenting?: boolean;
}) {
  return <ReactFlowProvider><DigitalTwin {...props}/></ReactFlowProvider>;
}

function DigitalTwin({devices, endpoints, incidents, select, openIncident, motion, preview, presenting}: Parameters<typeof Topology>[0]) {
  const [unmanaged, setUnmanaged] = useState('');
  const [endpointName, setEndpointName] = useState('');
  const [dismissed, setDismissed] = useState<number | null>(null);
  const surface = useRef<HTMLDivElement>(null);
  const flow = useReactFlow();
  const {nodes, edges, active} = useGraph(devices, endpoints, incidents, motion);
  const selectedEndpoint = endpoints.find(item => item.endpoint === endpointName);
  const incident = active.find(i => i.id !== dismissed) ??
    incidents.find(i => i.id !== dismissed && i.kind === 'automation_failure' &&
      ['open', 'acknowledged'].includes(i.status));
  const restoredLinks = edges.filter(edge => edge.data?.health === 'healthy' && edge.data.recovered).length;
  const healthy = edges.filter(edge => edge.data?.health === 'healthy').length;
  const evidenced = edges.length - edges.filter(edge => edge.data?.health === 'unknown').length;
  return <section ref={surface} className={`panel twin ${preview ? 'twin-preview' : ''} ${presenting ? 'twin-presenting' : ''}`}>
    <header className="twin-header">
      <div><h2>Network digital twin</h2><small>{isDemoMode ? 'GNS3 layout · Synthetic sample' : 'GNS3 lab'} · {healthy} healthy / {evidenced} observed links</small></div>
      <div className="twin-controls">
        <button title="Fit to screen" aria-label="Fit to screen" onClick={() => void flow.fitView({padding: .10, duration: motion ? 240 : 0})}><Crosshair size={17}/></button>
        {!preview && <><button title="Zoom out" aria-label="Zoom out" onClick={() => void flow.zoomOut()}><Minus size={17}/></button>
          <button title="Zoom in" aria-label="Zoom in" onClick={() => void flow.zoomIn()}><Plus size={17}/></button>
          <button title="Fullscreen topology" aria-label="Fullscreen topology" onClick={() => {
            const expand = () => surface.current?.classList.toggle('twin-expanded');
            if (!surface.current?.requestFullscreen || surface.current.classList.contains('twin-expanded')) {
              expand();
              return;
            }
            const action = document.fullscreenElement ? document.exitFullscreen() : surface.current.requestFullscreen();
            void action.catch(expand);
          }}><Maximize size={17}/></button></>}
      </div>
    </header>
    <div className="twin-canvas">
      <ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} edgeTypes={edgeTypes}
        fitView fitViewOptions={{padding: .09}} minZoom={.14} maxZoom={2} nodesDraggable={false}
        nodesConnectable={false} zoomOnScroll={!preview} preventScrolling={!preview}
        onNodeClick={(_, node) => {
          if (node.type === 'zone') return;
          const device = devices.find(item => item.device === node.id);
          if (endpoints.some(item => item.endpoint === node.id)) {
            setUnmanaged(''); setEndpointName(node.id);
          } else {
            setEndpointName('');
            if (device) {setUnmanaged(''); select(device);}
            else setUnmanaged(String(node.data.name));
          }
        }}>
        <Background gap={24} size={1} color="var(--twin-grid)"/>
        {!preview && <MiniMap pannable zoomable position="bottom-right" nodeStrokeWidth={4}
          nodeColor={node => colors[(node.data.health as Health) || 'unknown']} maskColor="var(--map-mask)"/>}
      </ReactFlow>
      {!preview && incident && <aside className="twin-alert" aria-label="Current topology incident">
        <div><Radio size={17}/><strong>{incident.device} {incident.port} · {label(incident.kind)}</strong>
          <button aria-label="Dismiss topology incident" onClick={() => setDismissed(incident.id)}><X size={15}/></button></div>
        <p>{incident.evidence.cause}</p>
        {incident.evidence.action && <p>Suggested Ansible recovery: {incident.evidence.action === 'enable' ? 'restore the approved enabled state' : 'restore the approved access VLAN'}.</p>}
        <button className="quiet" onClick={() => openIncident(incident)}>Inspect incident <ChevronRight size={15}/></button>
      </aside>}
      {!preview && !incident && restoredLinks > 0 && <aside className="twin-alert twin-restored" role="status">
        <div><ShieldCheck size={17}/><strong>{restoredLinks} restored {restoredLinks === 1 ? 'link' : 'links'} {isDemoMode ? 'in sample scenario' : 'verified by IOS'}</strong></div>
      </aside>}
      {!preview && unmanaged && <aside className="twin-alert twin-info"><div><strong>{unmanaged}</strong>
        <button aria-label="Close node information" onClick={() => setUnmanaged('')}><X size={15}/></button></div>
        <p>{unmanaged === 'Ubuntu' ? 'Automation server · 192.168.99.100 · ens33' : 'Independent telemetry is not collected for this node.'}</p></aside>}
      {selectedEndpoint && <EndpointDetail endpoint={selectedEndpoint} close={() => setEndpointName('')}/>}
    </div>
    <footer className="twin-footer">
      <div className="legend">{Object.entries(colors).map(([name, color]) =>
        <span key={name}><i style={{background: color}}/>{name === 'warning' ? 'Possible impact' : label(name)}</span>)}</div>
      <span title="Healthy endpoint links require both Ubuntu ICMP replies and current IOS access-port evidence.">
        <Activity size={14}/> Illustrative packets · traffic volume unmeasured
      </span>
      {!preview && <span title="Router-to-switch cabling is based on the lab layout and awaits independent verification.">
        {isDemoMode ? 'Sample timestamp' : 'Latest observation'} {date(devices.map(d => d.observed).filter(Boolean).sort().at(-1) ?? null)}
      </span>}
    </footer>
  </section>;
}

function EndpointDetail({endpoint: item, close}: {endpoint: Endpoint; close: () => void}) {
  const measure = (value: number | null | undefined, unit: string) =>
    item.icmp_current && value != null ? `${value}${unit}` : 'Unknown';
  const portStatus = (value?: string | null) => item.port_current && value ? label(value) : 'Unknown';
  return <aside className="twin-alert twin-info endpoint-detail" aria-label={`${item.endpoint} endpoint monitoring`}>
    <div><strong>{item.endpoint} · Endpoint monitoring</strong>
      <button aria-label="Close endpoint details" onClick={close}><X size={15}/></button></div>
    <span className="endpoint-state" style={{color: colors[item.state]}}>
      {item.state === 'warning' ? 'Possible impact' : label(item.state)}
    </span>
    <p>{item.reason}</p>
    <dl>
      <dt>IP address</dt><dd>{item.ip ?? 'Unknown'}</dd>
      <dt>Packet loss</dt><dd>{measure(item.icmp.loss_pct, '%')}</dd>
      <dt>Average response</dt><dd>{measure(item.icmp.rtt_ms, ' ms')}</dd>
      <dt>Last ICMP check</dt><dd>{date(item.checked)}{item.checked && !item.icmp_current ? ' (stale)' : ''}</dd>
      <dt>Connected switch</dt><dd>{item.device}</dd>
      <dt>Interface</dt><dd>{item.interface}</dd>
      <dt>Administrative / link</dt><dd>{portStatus(item.port.admin)} / {portStatus(item.port.link)}</dd>
      <dt>Line protocol</dt><dd>{portStatus(item.port.protocol)}</dd>
      <dt>Access VLAN / expected</dt><dd>{item.port_current ? item.port.vlan ?? 'Unknown' : 'Unknown'} / {item.expected_vlan}</dd>
      <dt>Last IOS check</dt><dd>{date(item.port_checked)}{item.port_checked && !item.port_current ? ' (unavailable)' : ''}</dd>
    </dl>
    {item.port_error && <p>IOS collection: {item.port_error}</p>}
  </aside>;
}
