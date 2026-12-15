import { useEffect, useRef } from 'react';
import { CircleCheck, CircleX, Clock3, GitBranch, LoaderCircle, Terminal } from 'lucide-react';
import { isDemoMode } from './demo';
import { date, label, type Job, type JobProgress, type JobTask } from './types';

function taskList(job: Job): JobProgress[] {
  if (job.progress?.length) return job.progress;
  const result = job.result;
  if (!result) return [];
  const steps: [string, unknown][] = job.kind === 'recover'
    ? [['Preflight', result.preflight], ['Recovery', result.execution], ['Verification', result.postflight]]
    : [['Collection', result]];
  return steps.flatMap(([phase, step]) => {
    if (!step || typeof step !== 'object' || !('events' in step) || !Array.isArray(step.events)) return [];
    return (step.events as JobTask[]).map(detail => ({phase, detail, time: ''}));
  });
}
function StatusIcon({status}: {status: string}) {
  if (['failed', 'unreachable'].includes(status)) return <CircleX className="task-failed" size={17}/>;
  if (status === 'ok') return <CircleCheck className="task-ok" size={17}/>;
  if (status === 'running') return <LoaderCircle className="task-running" size={17}/>;
  return <Clock3 size={17}/>;
}

export function JobPipeline({job}: {job: Job}) {
  const terminal = useRef<HTMLDivElement>(null);
  const journal = taskList(job);
  const latest = [...new Map(journal.map(step => [step.phase + '/' + step.detail.task, step])).values()];
  const recap = job.result?.recap;
  const diagnostics = typeof job.result?.diagnostics === 'string' && job.result.diagnostics;
  const error = typeof job.result?.error === 'string' && job.result.error;
  useEffect(() => {
    const panel = terminal.current;
    if (panel) panel.scrollTop = panel.scrollHeight;
  }, [job.id, journal.length, job.finished]);
  return <div className="pipeline">
    <div className="pipeline-steps">
      <h3><GitBranch size={16}/> Task progression</h3>
      {latest.length ? <ol>{latest.map(({phase, detail}) => <li key={phase + detail.task}>
        <StatusIcon status={detail.status}/><div><strong>{detail.task}</strong><small>{phase} · {label(detail.status)}{detail.changed ? ' · Changed' : ''}</small></div>
      </li>)}</ol> : <p>{job.status === 'queued' ? 'Waiting for the worker' : 'No task events recorded'}</p>}
    </div>
    <div className="pipeline-console">
      <header><Terminal size={16}/><strong>Ansible output</strong>
        <span>{isDemoMode ? 'Synthetic demo' : ['queued', 'running'].includes(job.status) ? 'Live' : 'Recorded'}</span></header>
      <div className="terminal-buffer" ref={terminal} tabIndex={0} aria-label="Ansible task output">
        {journal.length === 0 && <p>{job.status === 'running' ? 'Waiting for the first Ansible task…' : 'No task output recorded.'}</p>}
        {journal.map(({time, phase, detail}, index) => <div className="terminal-row" key={index}>
          <time>{time ? new Date(time).toLocaleTimeString() : ''}</time><b className={`terminal-${detail.status}`}>{detail.status}</b>
          <span>{phase} / {detail.task}{detail.device ? ` [${detail.device}]` : ''}
            {detail.message && <em>{detail.message}</em>}</span>
        </div>)}
        {Boolean(recap && typeof recap === 'object') && <div className="terminal-summary">
          {Object.entries(recap as Record<string, number>).map(([k, v]) => <span key={k}>{k}={v}</span>)}
        </div>}
        {error && <div className="terminal-error">{error}</div>}
        {diagnostics && <pre>{diagnostics}</pre>}
        {job.finished && <p>Finished {date(job.finished)}</p>}
      </div>
    </div>
  </div>;
}
