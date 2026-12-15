import { useId } from 'react';

export function BrandMark({size = 28}: {size?: number}) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 36 36" fill="none">
    <path d="M18 2.8 32 10.5v15L18 33.2 4 25.5v-15L18 2.8Z" stroke="currentColor" strokeWidth="1.7"/>
    <path d="M4.5 10.8 18 18l13.5-7.2M18 18v14.5M10 22.4l4 2.2M23 22.8l4-2.3" stroke="currentColor" strokeWidth="1.4"/>
    <path d="m12 10 6-3.2 6 3.2-6 3.2-6-3.2Z" fill="currentColor"/>
  </svg>;
}

export function NetworkArtwork() {
  const gradient = useId();
  const grid = useId();
  return <svg className="network-artwork" aria-hidden="true" viewBox="0 0 620 280" fill="none">
    <defs>
      <linearGradient id={gradient} x1="66" y1="242" x2="483" y2="48" gradientUnits="userSpaceOnUse">
        <stop stopColor="currentColor" stopOpacity="0"/><stop offset="1" stopColor="currentColor" stopOpacity=".9"/>
      </linearGradient>
      <pattern id={grid} width="19" height="19" patternUnits="userSpaceOnUse"><path d="M19 0H0v19" stroke="currentColor" strokeOpacity=".12"/></pattern>
    </defs>
    <path d="M0 0h620v280H0z" fill={`url(#${grid})`} opacity=".45"/>
    <g stroke={`url(#${gradient})`}>
      <ellipse cx="390" cy="151" rx="196" ry="96" transform="rotate(-17 390 151)"/>
      <ellipse cx="390" cy="151" rx="159" ry="82" transform="rotate(-17 390 151)" strokeDasharray="3 5"/>
      <ellipse cx="390" cy="151" rx="121" ry="63" transform="rotate(-17 390 151)"/>
      <path d="M58 155h102l57-42h102m-135 92h80l57-38m160-61h51l45-33h43m-150 128h78l36 30h36M346 56v35m80 145v-33" strokeWidth="1.2"/>
    </g>
    <g fill="currentColor"><circle cx="216" cy="113" r="3"/><circle cx="184" cy="205" r="2"/>
      <circle cx="531" cy="106" r="3"/><circle cx="426" cy="236" r="2"/><circle cx="568" cy="80" r="2"/></g>
    <g transform="translate(328 74) scale(3.8)" stroke="currentColor">
      <path d="M18 2.8 32 10.5v15L18 33.2 4 25.5v-15L18 2.8Z" fill="currentColor" fillOpacity=".09" strokeWidth=".58"/>
      <path d="M4.5 10.8 18 18l13.5-7.2M18 18v14.5M10 22.4l4 2.2M23 22.8l4-2.3" strokeWidth=".48"/>
      <path d="m12 10 6-3.2 6 3.2-6 3.2-6-3.2Z" fill="currentColor" fillOpacity=".63" strokeWidth=".35"/>
    </g>
  </svg>;
}

export type Hardware = 'server' | 'switch' | 'router' | 'pc' | 'management';

export function HardwareIcon({kind}: {kind: Hardware}) {
  return <svg aria-hidden="true" viewBox="0 0 56 44" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    {kind === 'router' ? <>
      <path d="M5 18 14 9h28l9 9v14H5zM5 18h46M15 24h6m-3-3 3 3-3 3m23 0h-6m3-3-3 3 3 3"/>
      <circle cx="27.5" cy="25" r="1.7" fill="currentColor"/>
    </> : kind === 'pc' ? <>
      <rect x="7" y="5" width="42" height="27" rx="3"/><path d="M7 26h42M22 38h12m-6-6v6M19 15l4 4-4 3m7 0h8"/>
    </> : kind === 'server' ? <>
      <rect x="10" y="4" width="36" height="36" rx="3"/><path d="M10 16h36M10 28h36M17 10h4m-4 12h4m-4 12h4M31 10h8m-8 12h8m-8 12h8"/>
    </> : <>
      <rect x="4" y="11" width="48" height="22" rx="3"/><path d="M10 16h36M12 22h4v5h-4zm7 0h4v5h-4zm7 0h4v5h-4zm7 0h4v5h-4z"/>
      <circle cx="43" cy="24.5" r="1.5" fill="currentColor"/>
    </>}
  </svg>;
}
