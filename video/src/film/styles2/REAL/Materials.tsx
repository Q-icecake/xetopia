import type {RealId} from './model';
// Procedural materials only. Filters are bounded to their material or a 96px grain tile.
export const Materials=({id,blue,frame}:{id:RealId;blue:number;frame:number})=><defs>
  <linearGradient id="wall" x2=".85" y2="1"><stop stopColor={id==='R1'?'#302638':id==='R6'?'#77736a':'#393330'}/><stop offset=".58" stopColor={id==='R1'?'#67505d':id==='R6'?'#b6a58a':'#5f5145'}/><stop offset="1" stopColor="#292422"/></linearGradient>
  <linearGradient id="side" x2="1" y2=".1"><stop stopColor="#19151c"/><stop offset="1" stopColor="#54443e"/></linearGradient>
  <linearGradient id="floor" x2=".15" y2="1"><stop stopColor="#6c4f36"/><stop offset="1" stopColor="#221d1c"/></linearGradient>
  <linearGradient id="wood" x2="0" y2="1"><stop stopColor="#b18551"/><stop offset=".24" stopColor="#967048"/><stop offset=".5" stopColor="#a47845"/><stop offset="1" stopColor="#634329"/></linearGradient>
  <linearGradient id="wood-edge" x2="0" y2="1"><stop stopColor="#bc925f"/><stop offset=".17" stopColor="#72482b"/><stop offset="1" stopColor="#39261f"/></linearGradient>
  <linearGradient id="paper" x2=".15" y2="1"><stop stopColor="#eadcc1"/><stop offset=".6" stopColor="#c8b599"/><stop offset="1" stopColor="#9c8264"/></linearGradient>
  <linearGradient id="ceramic" x2="1" y2=".15"><stop stopColor="#514137"/><stop offset=".3" stopColor="#d2b58e"/><stop offset=".6" stopColor="#b08f68"/><stop offset="1" stopColor="#574236"/></linearGradient>
  <linearGradient id="cloth" x2="1"><stop stopColor="#201d21"/><stop offset=".22" stopColor="#5b5150"/><stop offset=".35" stopColor="#272127"/><stop offset=".63" stopColor="#71625c"/><stop offset=".78" stopColor="#302930"/><stop offset="1" stopColor="#514448"/></linearGradient>
  <linearGradient id="board" x2=".9" y2="1"><stop stopColor="#28352e"/><stop offset=".52" stopColor="#18251f"/><stop offset="1" stopColor="#0f1716"/></linearGradient>
  <radialGradient id="x-body" cx=".32" cy=".2" r=".95"><stop stopColor="#fff0a2"/><stop offset=".32" stopColor="#ffda67"/><stop offset=".72" stopColor="#e5a12b"/><stop offset="1" stopColor="#93521f"/></radialGradient>
  <radialGradient id="warm"><stop stopColor="#ffce79" stopOpacity=".55"/><stop offset=".45" stopColor="#e4a45c" stopOpacity=".16"/><stop offset="1" stopColor="#d49b4c" stopOpacity="0"/></radialGradient>
  <radialGradient id="blue-spill" cx=".63" cy=".36" r=".76"><stop stopColor="#64baff" stopOpacity=".74"/><stop offset=".45" stopColor="#348cdb" stopOpacity=".46"/><stop offset="1" stopColor="#123765" stopOpacity=".15"/></radialGradient>
  <linearGradient id="blue-reflect" x2="0" y2="1"><stop stopColor="#a4dcff" stopOpacity={blue*.82}/><stop offset="1" stopColor="#1478da" stopOpacity={blue*.22}/></linearGradient>
  <linearGradient id="acrylic" x2="1" y2="1"><stop stopColor="#d5f2ff"/><stop offset=".15" stopColor="#5abaff"/><stop offset=".5" stopColor="#237bc7"/><stop offset="1" stopColor="#154479"/></linearGradient>
  <radialGradient id="vignette" rx=".6" ry=".6"><stop offset=".36" stopColor="#080509" stopOpacity="0"/><stop offset="1" stopColor="#080509" stopOpacity={id==='R6'?'.3':'.7'}/></radialGradient>
  <filter id="plaster"><feTurbulence type="fractalNoise" baseFrequency=".07 .15" numOctaves="2" seed="13"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="soft-light"/></filter>
  <filter id="fibers"><feTurbulence type="fractalNoise" baseFrequency=".09 .65" numOctaves="1" seed="7"/><feColorMatrix type="saturate" values="0"/><feComposite in2="SourceGraphic" operator="in"/><feBlend in="SourceGraphic" mode="soft-light"/></filter>
  <filter id="soft"><feGaussianBlur stdDeviation="3"/></filter>
  <filter id="penumbra" x="-30%" y="-70%" width="160%" height="240%"><feGaussianBlur stdDeviation={id==='R1'?1.2:4}/></filter>
  <filter id="dustblur"><feGaussianBlur stdDeviation=".6"/></filter>
  <filter id="finegrain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="1" seed="32"/><feColorMatrix type="saturate" values="0"/></filter>
  <pattern id="grain" width="96" height="96" patternUnits="userSpaceOnUse" patternTransform={`translate(${frame*17%96} ${frame*23%96})`}><rect width="96" height="96" filter="url(#finegrain)"/></pattern>
  <pattern id="woodgrain" width="210" height="27" patternUnits="userSpaceOnUse"><path d="M-20 3Q45 12 95 5T235 8M-20 11Q60 21 140 11T230 17M-20 22Q45 14 120 23T230 20" stroke="#2a160c" fill="none" strokeWidth=".7" opacity=".3"/><path d="M30 7Q80 -2 130 7Q80 16 30 7Z" stroke="#e0b779" fill="none" strokeWidth=".6" opacity=".28"/></pattern>
  <clipPath id="window-clip"><path d="M90 66L234 70V244L90 258Z"/></clipPath>
  <clipPath id="board-clip"><rect x="324" y="75" width="334" height="201" rx="2"/></clipPath>
  <clipPath id="desk-clip"><path d={`M193 ${id==='R6'?289:312}H599L690 376H130Z`}/></clipPath>
</defs>;
