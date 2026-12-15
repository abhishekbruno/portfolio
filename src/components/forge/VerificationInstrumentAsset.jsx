import React, { useState } from 'react';
import { VERIFICATION_CHECKPOINTS as CHECKPOINTS } from './verificationCheckpoints';

/** Physical testing instrument with an animated dial and a glass molecular specimen chamber. */
export default function VerificationInstrumentAsset({isActive=false, reducedMotion=false, selectedId: controlledId, onSelect}) {
  const [internalId,setInternalId] = useState('gate3');
  const selectedId = controlledId ?? internalId;
  const select = onSelect ?? setInternalId;
  const selected = CHECKPOINTS.find(p=>p.id===selectedId) || CHECKPOINTS[2];

  return <div className={`artifact-object artifact-verification ${isActive?'artifact-awake':''}`} role="region"
    aria-label="The Verification Instrument — calibrated testing and refinement mechanism">
    <div className="artifact-stage art-verification-stage">
      <svg viewBox="0 0 450 446" className="artifact-svg" role="img" aria-label="Antique gunmetal laboratory machine with a moving analog dial and a glass molecular specimen chamber">
        <defs>
          <linearGradient id="ve-casing" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#d0bba9"/><stop offset=".22" stopColor="#45474e"/><stop offset=".53" stopColor="#121720"/><stop offset=".76" stopColor="#545960"/><stop offset="1" stopColor="#171a21"/></linearGradient>
          <radialGradient id="ve-dial"><stop stopColor="#252d35"/><stop offset=".65" stopColor="#111820"/><stop offset="1" stopColor="#05070b"/></radialGradient>
          <linearGradient id="ve-glass" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#a2b4ba" stopOpacity=".23"/><stop offset=".3" stopColor="#17212b" stopOpacity=".22"/><stop offset=".65" stopColor="#111b24" stopOpacity=".45"/><stop offset="1" stopColor="#a9c1c8" stopOpacity=".24"/></linearGradient>
          <linearGradient id="ve-needle" x1="0" y1="0" x2="1" y2="0"><stop stopColor="#711122"/><stop offset=".5" stopColor="#f15c71"/><stop offset="1" stopColor="#9b2035"/></linearGradient>
        </defs>
        <ellipse cx="229" cy="425" rx="187" ry="11" fill="#000" opacity=".57"/>
        <path d="M85 40 L364 40L401 77V384L370 414H78L49 386V76Z" fill="#040509" stroke="#a39a90" strokeWidth="3"/>
        <path d="M91 52H357L391 82V376L364 402H84L61 380V81Z" fill="url(#ve-casing)" stroke="#d4c4b4" strokeOpacity=".56" strokeWidth="1.3"/>
        <path d="M103 69H345L370 91V357L345 382H103L82 361V91Z" fill="#090c11" stroke="#67605c" strokeWidth="2"/>
        {/* Beveled analog inspection dial. */}
        <circle cx="224" cy="186" r="120" fill="#080a0e" stroke="#c7b8a5" strokeWidth="4"/>
        <circle cx="224" cy="186" r="109" fill="url(#ve-casing)" stroke="#282b30" strokeWidth="3"/>
        <circle cx="224" cy="186" r="99" fill="url(#ve-dial)" stroke="#7e746e" strokeWidth="2"/>
        <circle cx="224" cy="186" r="83" fill="none" stroke="#8d877e" strokeOpacity=".5" strokeWidth="1"/>
        {Array.from({length:46},(_,i)=>{
          const a = (i/45)*Math.PI*1.55 + Math.PI*.725;
          const big=i%5===0;
          return <line key={i}
            x1={224+Math.cos(a)*(big?78:84)} y1={186+Math.sin(a)*(big?78:84)}
            x2={224+Math.cos(a)*92} y2={186+Math.sin(a)*92}
            stroke={big?'#d4bfae':'#777878'} strokeWidth={big?2:1} strokeOpacity={big?'.94':'.6'}/>;
        })}
        <g style={{ transform:`rotate(${selected.angle}deg)`, transformOrigin:'224px 186px',
          transition:reducedMotion?'none':'transform 650ms cubic-bezier(.22,1,.36,1)'}}>
          <path d="M221 194L224 92L227 194Z" fill="url(#ve-needle)" stroke="#ec7480" strokeWidth=".8"/>
          <path d="M224 192L224 228" stroke="#b04458" strokeWidth="4"/>
        </g>
        <circle cx="224" cy="186" r="15" fill="url(#ve-casing)" stroke="#d8c5b7" strokeWidth="1.5"/>
        <circle cx="224" cy="186" r="5" fill="#0e1117" stroke="#d8cec2"/>
        <path d="M170 142q54 -30 108 0" stroke="#c0b2a4" strokeOpacity=".42" fill="none"/>
        <text x="224" y="239" textAnchor="middle" fontFamily="monospace" fontSize="10" fill="#dfd6cf" letterSpacing="2">1IEP / RMSD</text>
        <text x="224" y="254" textAnchor="middle" fontFamily="monospace" fontSize="8" fill="#a99587" letterSpacing="1.5">CALIBRATED TEST CHAMBER</text>
        {/* Glass inspection well and engraved specimen frame. */}
        <rect x="126" y="305" width="196" height="78" rx="10" fill="#05070b" stroke="#b9a89a" strokeWidth="3"/>
        <rect x="136" y="314" width="176" height="59" rx="5" fill="url(#ve-glass)" stroke="#676d70" strokeWidth="1"/>
        <g className="art-specimen-scan" transform="translate(224 343)" fill="none" stroke="#ca9b92" strokeWidth="2.1" opacity=".9">
          <path d="M-46 -5L-20 -19L5 -5L5 22L-20 36L-46 22Z M5 -5L30 -18L53 -5L53 20L30 33L5 22"/>
          <path d="M-20 -19V-34M30 -18L42 -33M-46 22L-59 31M30 33L40 46"/>
          {[[ -20,-19],[5,-5],[30,-18],[53,20],[-46,22]].map(([x,y],i)=> <circle key={i} cx={x} cy={y} r="4" fill={i===1?'#bd3d52':'#bba79b'}/>)}
        </g>
        <path d="M148 318H296" stroke="#ebede6" strokeOpacity=".3" strokeWidth="2"/>
        {/* Machine control knobs and status valves. */}
        {[[96,331],[349,331]].map(([x,y],i)=><g key={i}>
          <circle cx={x} cy={y} r="18" fill="url(#ve-casing)" stroke="#bdb0a4" strokeWidth="1.8"/>
          <circle cx={x} cy={y} r="9" fill="#0b1016" stroke="#e2cdc0" strokeWidth="1"/>
          <path d={`M${x} ${y-10}V${y-5}`} stroke="#ca475c" strokeWidth="2"/>
        </g>)}
        <circle cx="354" cy="110" r="6" fill={isActive?'#bb354a':'#633340'} stroke="#d0b8ac"/>
        <g stroke="#b7a69a" opacity=".7" strokeWidth="1.4">
          {[[92,90],[355,90],[92,378],[355,378]].map(([x,y],i)=><g key={i}><circle cx={x} cy={y} r="5" fill="#343339"/>
            <path d={`M${x-2} ${y-2}l4 4M${x+2} ${y-2}l-4 4`}/></g>)}
        </g>
      </svg>
      <div className="art-object-stamp">INSTRUMENT IV <span>/ NO FABRICATED TEST READINGS</span></div>
    </div>
    <div className="art-engraved-controls art-selector-wrap" role="group" aria-label="Select validation checkpoint">
      {CHECKPOINTS.map((cp,i)=><button type="button" key={cp.id} aria-pressed={cp.id===selectedId}
        className={`art-selector ${cp.id===selectedId?'is-selected':''}`} onClick={()=>select(cp.id)}>
        <small>{String(i+1).padStart(2,'0')}</small><span>{cp.name}</span>
      </button>)}
    </div>
    <div className="art-object-inscription" aria-live="polite">
      <span className="art-inscription-code">{selected.label} / {selected.status}</span>
      <p>{selected.detail}</p>
    </div>
  </div>;
}
