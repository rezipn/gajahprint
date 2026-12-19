const TREE_DOTS = [
  [-10, -8], [-3, -13], [6, -10], [11, -3], [-13, 1], [2, -4], [9, 4], [-7, 5],
] as const;

function Tree({ x, y, s = 1, dark = false }: { x: number; y: number; s?: number; dark?: boolean }) {
  const id = dark ? 'soloTree' : 'smgTree';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="5" cy="25" rx="19" ry="4.5" fill="#10251a" opacity=".24" filter="url(#cityBlur)" />
      <path d="M-2.6 24 L-.8 7 L2.2 7 L4.4 24 Z" fill={dark ? 'url(#soloTrunk)' : 'url(#smgTrunk)'} />
      <path d="M0 12 L-10 2 M1 10 L11 -1" stroke="#4b3427" strokeWidth="3" strokeLinecap="round" />
      <circle cx="-12" cy="2" r="12" fill={`url(#${id})`} />
      <circle cx="12" cy="1" r="13" fill={`url(#${id})`} />
      <circle cx="0" cy="-10" r="16" fill={`url(#${id})`} />
      <path d="M-22 5 Q0 18 23 4 Q15 17 0 17 Q-16 17 -22 5Z" fill="#174c2a" opacity=".42" />
      {TREE_DOTS.map(([dx, dy], i) => (
        <circle key={i} cx={dx} cy={dy} r={i % 3 === 0 ? 2.2 : 1.45} fill="#d9f99d" opacity={i % 2 ? .34 : .58} />
      ))}
      <path d="M-15 -17 Q-4 -25 8 -20" fill="none" stroke="#ecfccb" strokeWidth="2.4" strokeLinecap="round" opacity=".55" />
    </g>
  );
}

function Lamp({ x, y, s = 1, dark = false }: { x: number; y: number; s?: number; dark?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="5" cy="2" rx="10" ry="2.6" fill="#101820" opacity=".22" filter="url(#cityBlur)" />
      <path d="M-2 1 L0 -25 L2.4 -25 L3.6 1 Z" fill={dark ? 'url(#soloPole)' : 'url(#smgPole)'} />
      <ellipse cx="1" cy="1" rx="4.8" ry="1.8" fill={dark ? '#59636d' : '#78909c'} />
      <circle cx="1" cy="-29" r="10" fill="url(#lampGlow)" />
      <path d="M-4.5 -34 Q1 -39 6.5 -34 L4.8 -27 Q1 -24.5 -2.8 -27 Z" fill="url(#lampGlass)" stroke={dark ? '#d7dde3' : '#90a4ae'} strokeWidth=".8" />
      <path d="M-5 -34 Q1 -38.5 7 -34" fill="none" stroke={dark ? '#f8fafc' : '#607d8b'} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

function SharedDefs() {
  return (
    <defs>
      <filter id="cityBlur" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="3.2" />
      </filter>
      <filter id="citySoft" x="-35%" y="-35%" width="170%" height="170%">
        <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#10231c" floodOpacity=".24" />
      </filter>
      <radialGradient id="lampGlow">
        <stop offset="0" stopColor="#fff7cc" stopOpacity=".95" />
        <stop offset=".42" stopColor="#fde68a" stopOpacity=".48" />
        <stop offset="1" stopColor="#fde68a" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="lampGlass" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#fffbeb" />
        <stop offset=".55" stopColor="#fde68a" />
        <stop offset="1" stopColor="#f59e0b" />
      </linearGradient>
      <pattern id="grassTexture" width="13" height="11" patternUnits="userSpaceOnUse" patternTransform="rotate(-12)">
        <path d="M2 10 Q3 4 1 1 M7 11 Q8 5 11 2 M11 10 Q10 6 12 4" fill="none" stroke="#dcfce7" strokeWidth="1" opacity=".5" />
        <circle cx="4" cy="7" r=".8" fill="#14532d" opacity=".45" />
        <circle cx="10" cy="8" r=".7" fill="#bbf7d0" opacity=".5" />
      </pattern>
      <pattern id="stoneTexture" width="18" height="13" patternUnits="userSpaceOnUse" patternTransform="rotate(-8)">
        <path d="M0 6.5 H18 M5 0 V6.5 M13 6.5 V13" stroke="#94a3ad" strokeWidth=".8" opacity=".42" />
        <circle cx="3" cy="3" r=".7" fill="#ffffff" opacity=".65" />
        <circle cx="15" cy="10" r=".8" fill="#64748b" opacity=".35" />
      </pattern>
      <pattern id="darkStoneTexture" width="19" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(-7)">
        <path d="M0 7 H19 M6 0 V7 M14 7 V14" stroke="#aeb8c2" strokeWidth=".75" opacity=".2" />
        <circle cx="4" cy="3" r=".7" fill="#fff" opacity=".28" />
        <circle cx="16" cy="11" r=".8" fill="#000" opacity=".5" />
      </pattern>
      <pattern id="roofTexture" width="10" height="7" patternUnits="userSpaceOnUse">
        <path d="M0 6 Q2.5 2 5 6 Q7.5 2 10 6" fill="none" stroke="#64748b" strokeWidth=".8" opacity=".42" />
      </pattern>
    </defs>
  );
}

function SemarangArt() {
  return (
    <svg className="city-art city-art-3d" viewBox="0 0 280 170" role="img" aria-label="Ilustrasi 3D landmark Semarang">
      <SharedDefs />
      <defs>
        <linearGradient id="smgTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".48" stopColor="#edf2ef" /><stop offset="1" stopColor="#cbd8d2" />
        </linearGradient>
        <linearGradient id="smgSideL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#8fa69d" /><stop offset="1" stopColor="#4f6b62" />
        </linearGradient>
        <linearGradient id="smgSideF" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#aebdb7" /><stop offset=".18" stopColor="#7f968d" /><stop offset="1" stopColor="#405a51" />
        </linearGradient>
        <linearGradient id="smgSideR" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6f8b81" /><stop offset="1" stopColor="#314a42" />
        </linearGradient>
        <linearGradient id="grassBack" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#65b96f" /><stop offset=".55" stopColor="#2f8f46" /><stop offset="1" stopColor="#176b35" />
        </linearGradient>
        <linearGradient id="grassLeft" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#57aa5e" /><stop offset="1" stopColor="#1d7138" />
        </linearGradient>
        <linearGradient id="grassRight" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3f9950" /><stop offset="1" stopColor="#145c2e" />
        </linearGradient>
        <radialGradient id="smgTree" cx=".32" cy=".24" r=".82">
          <stop offset="0" stopColor="#a7e8a1" /><stop offset=".42" stopColor="#4caf50" /><stop offset=".78" stopColor="#23753a" /><stop offset="1" stopColor="#14532d" />
        </radialGradient>
        <linearGradient id="smgTrunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#8d6e63" /><stop offset=".55" stopColor="#5d4037" /><stop offset="1" stopColor="#38251f" />
        </linearGradient>
        <linearGradient id="smgPole" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#cfd8dc" /><stop offset=".5" stopColor="#607d8b" /><stop offset="1" stopColor="#263238" />
        </linearGradient>
        <radialGradient id="plazaTop" cx=".38" cy=".3" r=".85">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".58" stopColor="#e2e8e6" /><stop offset="1" stopColor="#aebbb8" />
        </radialGradient>
        <linearGradient id="monumentL" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" /><stop offset="1" stopColor="#cbd5d8" />
        </linearGradient>
        <linearGradient id="monumentR" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#9fb0b7" /><stop offset="1" stopColor="#546e7a" />
        </linearGradient>
        <clipPath id="smgPlatformClip"><polygon points="140,18 238,58 204,132 76,132 42,58" /></clipPath>
        <clipPath id="smgPlazaClip"><ellipse cx="140" cy="94" rx="39" ry="19" /></clipPath>
      </defs>

      <ellipse cx="143" cy="151" rx="104" ry="11" fill="#17352a" opacity=".24" filter="url(#cityBlur)" />
      <g filter="url(#citySoft)">
        <polygon points="42,58 76,132 76,146 42,72" fill="url(#smgSideL)" />
        <polygon points="76,132 204,132 204,146 76,146" fill="url(#smgSideF)" />
        <polygon points="204,132 238,58 238,72 204,146" fill="url(#smgSideR)" />
        <path d="M42 72 L76 146 H204 L238 72" fill="none" stroke="#223f36" strokeWidth="1.2" opacity=".38" />
        <polygon points="140,18 238,58 204,132 76,132 42,58" fill="url(#smgTop)" />
        <polygon points="140,18 238,58 204,132 76,132 42,58" fill="url(#stoneTexture)" opacity=".52" />
        <polygon points="140,24 229,60 198,126 82,126 51,60" fill="#f7faf7" stroke="#ffffff" strokeWidth="2" />
        <polygon points="140,24 229,60 198,126 82,126 51,60" fill="url(#stoneTexture)" opacity=".34" />
      </g>

      <g clipPath="url(#smgPlatformClip)">
        <polygon points="140,27 184,45 162,75 118,75 96,45" fill="url(#grassBack)" />
        <polygon points="55,61 101,53 117,81 76,116 63,105" fill="url(#grassLeft)" />
        <polygon points="225,61 179,53 163,81 204,116 217,105" fill="url(#grassRight)" />
        <polygon points="84,125 114,93 130,107 113,126" fill="url(#grassLeft)" />
        <polygon points="196,125 166,93 150,107 167,126" fill="url(#grassRight)" />
        <g fill="url(#grassTexture)" opacity=".72">
          <polygon points="140,27 184,45 162,75 118,75 96,45" />
          <polygon points="55,61 101,53 117,81 76,116 63,105" />
          <polygon points="225,61 179,53 163,81 204,116 217,105" />
          <polygon points="84,125 114,93 130,107 113,126" />
          <polygon points="196,125 166,93 150,107 167,126" />
        </g>
        <path d="M96 45 L140 27 L184 45 M55 61 L101 53 L117 81 M225 61 L179 53 L163 81" fill="none" stroke="#dcfce7" strokeWidth="2" opacity=".62" />
        <path d="M51 60 L82 126 H198 L229 60" fill="none" stroke="#7d948b" strokeWidth="1.4" opacity=".5" />
        <polygon points="42,58 140,18 112,132 76,132" fill="#ffffff" opacity=".13" />
      </g>

      <Tree x={78} y={48} s={.72} />
      <Tree x={202} y={48} s={.72} />
      <Lamp x={62} y={82} s={.78} />
      <Lamp x={218} y={82} s={.78} />

      <ellipse cx="145" cy="101" rx="42" ry="18" fill="#24443a" opacity=".24" filter="url(#cityBlur)" />
      <path d="M101 94 Q140 116 179 94 L179 101 Q140 123 101 101Z" fill="#7d918b" />
      <ellipse cx="140" cy="94" rx="39" ry="19" fill="url(#plazaTop)" stroke="#ffffff" strokeWidth="2" />
      <g clipPath="url(#smgPlazaClip)">
        <ellipse cx="140" cy="94" rx="31" ry="14.5" fill="none" stroke="#9db0aa" strokeWidth="1.2" opacity=".72" />
        <ellipse cx="140" cy="94" rx="22" ry="10" fill="none" stroke="#b7c5c0" strokeWidth="1" />
        {[-32, -20, -9, 9, 20, 32].map(dx => <path key={dx} d={`M140 94 L${140 + dx} ${94 + Math.abs(dx) * .34}`} stroke="#9db0aa" strokeWidth=".9" opacity=".58" />)}
        <rect x="101" y="75" width="78" height="38" fill="url(#stoneTexture)" opacity=".46" />
        <polygon points="104,78 140,75 124,113 104,108" fill="#fff" opacity=".24" />
      </g>

      <polygon points="140,98 163,108 140,114 116,106" fill="#17352a" opacity=".2" filter="url(#cityBlur)" />
      <path d="M124 98 Q140 105 156 98 L156 104 Q140 111 124 104Z" fill="#607d8b" />
      <ellipse cx="140" cy="98" rx="16" ry="5.5" fill="#eceff1" stroke="#ffffff" />
      <polygon points="131,98 140,39 140,99" fill="url(#monumentL)" />
      <polygon points="140,39 150,98 140,99" fill="url(#monumentR)" />
      <path d="M140 39 V99" stroke="#ffffff" strokeWidth="1.5" opacity=".9" />
      <polygon points="140,20 147,41 140,39" fill="#78909c" />
      <polygon points="140,20 140,39 133,41" fill="#eceff1" />
      <path d="M133 41 H147 L150 48 H130Z" fill="#455a64" />
      <path d="M140 55 l3.2 6.4 7 .9-5.1 4.8 1.4 6.9-6.5-3.5-6.5 3.5 1.4-6.9-5.1-4.8 7-.9Z" fill="#263238" transform="translate(1.8 1.8)" opacity=".35" />
      <path d="M140 55 l3.2 6.4 7 .9-5.1 4.8 1.4 6.9-6.5-3.5-6.5 3.5 1.4-6.9-5.1-4.8 7-.9Z" fill="url(#lampGlass)" stroke="#8d6e00" strokeWidth=".7" />

      <Tree x={66} y={101} s={.62} />
      <Tree x={214} y={101} s={.62} />
      <Lamp x={94} y={124} s={.66} />
      <Lamp x={186} y={124} s={.66} />
      <path d="M76 132 H204" stroke="#ffffff" strokeWidth="2" opacity=".55" />
    </svg>
  );
}

function Building({ x, y, w, h, roof = 24, main = false }: { x: number; y: number; w: number; h: number; roof?: number; main?: boolean }) {
  const side = Math.max(7, w * .28);
  return (
    <g>
      <ellipse cx={x + w / 2 + 5} cy={y + h + 4} rx={w * .72} ry="5" fill="#05080c" opacity=".42" filter="url(#cityBlur)" />
      <polygon points={`${x + w},${y} ${x + w + side},${y - 6} ${x + w + side},${y + h - 6} ${x + w},${y + h}`} fill="url(#soloWallSide)" />
      <rect x={x} y={y} width={w} height={h} rx="2" fill="url(#soloWall)" />
      <rect x={x} y={y} width={w} height={h} rx="2" fill="url(#stoneTexture)" opacity=".18" />
      <path d={`M${x + 3} ${y + 3} V${y + h - 3}`} stroke="#ffffff" strokeWidth="2" opacity=".75" />
      <polygon points={`${x + w / 2},${y - roof} ${x + w + 4},${y + 2} ${x + w / 2},${y + 2}`} fill="url(#soloRoofR)" />
      <polygon points={`${x + w / 2},${y - roof} ${x + w / 2},${y + 2} ${x - 4},${y + 2}`} fill="url(#soloRoofL)" />
      <polygon points={`${x + w / 2},${y - roof} ${x + w + 4},${y + 2} ${x - 4},${y + 2}`} fill="url(#roofTexture)" opacity=".55" />
      <path d={`M${x + w / 2} ${y - roof} L${x - 4} ${y + 2} M${x + w / 2} ${y - roof} L${x + w + 4} ${y + 2}`} stroke="#ffffff" strokeWidth="1.3" opacity=".72" />
      <rect x={x - 2} y={y + 1} width={w + 4} height="5" rx="1.5" fill="#eef2f4" />
      <rect x={x - 2} y={y + 5} width={w + 4} height="2" fill="#93a5af" opacity=".65" />
      {[.28, .72].map((p, i) => (
        <g key={i}>
          <rect x={x + w * p - 3.4} y={y + h * .24} width="6.8" height={main ? 15 : 11} rx="3.2" fill="url(#soloWindow)" stroke="#dbe4e8" strokeWidth=".8" />
          <path d={`M${x + w * p - 1.6} ${y + h * .27} V${y + h * .24 + (main ? 11 : 8)}`} stroke="#fff" strokeWidth="1.1" opacity=".72" />
        </g>
      ))}
      {main ? (
        <>
          <path d={`M${x + w / 2 - 7} ${y + h} V${y + h - 19} Q${x + w / 2} ${y + h - 27} ${x + w / 2 + 7} ${y + h - 19} V${y + h}Z`} fill="url(#soloDoor)" stroke="#e2e8f0" />
          <path d={`M${x + w / 2} ${y + h - 24} V${y + h}`} stroke="#94a3b8" strokeWidth="1" />
          <circle cx={x + w / 2} cy={y - roof - 5} r="3.2" fill="url(#lampGlass)" stroke="#fff" strokeWidth=".8" />
          <path d={`M${x + w / 2} ${y - roof - 2} V${y - roof + 3}`} stroke="#f8fafc" strokeWidth="2" />
        </>
      ) : (
        <path d={`M${x + w / 2 - 5} ${y + h} V${y + h - 13} Q${x + w / 2} ${y + h - 18} ${x + w / 2 + 5} ${y + h - 13} V${y + h}Z`} fill="url(#soloDoor)" />
      )}
    </g>
  );
}

function SoloArt() {
  return (
    <svg className="city-art city-art-3d" viewBox="0 0 280 170" role="img" aria-label="Ilustrasi 3D landmark Solo">
      <SharedDefs />
      <defs>
        <linearGradient id="soloTop" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4b5563" /><stop offset=".42" stopColor="#252d36" /><stop offset="1" stopColor="#0b0f14" />
        </linearGradient>
        <linearGradient id="soloSideL" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#303943" /><stop offset="1" stopColor="#11161d" />
        </linearGradient>
        <linearGradient id="soloSideF" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#59636e" /><stop offset=".16" stopColor="#252d36" /><stop offset="1" stopColor="#05080c" />
        </linearGradient>
        <linearGradient id="soloSideR" x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d242d" /><stop offset="1" stopColor="#05080c" />
        </linearGradient>
        <radialGradient id="soloTree" cx=".3" cy=".22" r=".85">
          <stop offset="0" stopColor="#c6f6a5" /><stop offset=".4" stopColor="#65a83e" /><stop offset=".78" stopColor="#2f6b2f" /><stop offset="1" stopColor="#173d22" />
        </radialGradient>
        <linearGradient id="soloTrunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#795548" /><stop offset=".55" stopColor="#4e342e" /><stop offset="1" stopColor="#241612" />
        </linearGradient>
        <linearGradient id="soloPole" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f8fafc" /><stop offset=".5" stopColor="#94a3b8" /><stop offset="1" stopColor="#334155" />
        </linearGradient>
        <linearGradient id="soloWall" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#ffffff" /><stop offset=".58" stopColor="#eef2f4" /><stop offset="1" stopColor="#b9c6ce" />
        </linearGradient>
        <linearGradient id="soloWallSide" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#aebbc3" /><stop offset="1" stopColor="#687782" />
        </linearGradient>
        <linearGradient id="soloRoofL" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#e2e8f0" /><stop offset="1" stopColor="#ffffff" />
        </linearGradient>
        <linearGradient id="soloRoofR" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#b6c3cb" /><stop offset="1" stopColor="#71828d" />
        </linearGradient>
        <linearGradient id="soloWindow" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#bae6fd" /><stop offset=".45" stopColor="#334155" /><stop offset="1" stopColor="#0f172a" />
        </linearGradient>
        <linearGradient id="soloDoor" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#475569" /><stop offset="1" stopColor="#111827" />
        </linearGradient>
        <clipPath id="soloPlatformClip"><polygon points="76,38 204,38 248,84 208,134 72,134 32,84" /></clipPath>
      </defs>

      <ellipse cx="143" cy="153" rx="108" ry="11" fill="#05080c" opacity=".34" filter="url(#cityBlur)" />
      <g filter="url(#citySoft)">
        <polygon points="32,84 72,134 72,148 32,98" fill="url(#soloSideL)" />
        <polygon points="72,134 208,134 208,148 72,148" fill="url(#soloSideF)" />
        <polygon points="208,134 248,84 248,98 208,148" fill="url(#soloSideR)" />
        <polygon points="76,38 204,38 248,84 208,134 72,134 32,84" fill="url(#soloTop)" />
        <polygon points="76,38 204,38 248,84 208,134 72,134 32,84" fill="url(#darkStoneTexture)" />
        <polygon points="80,44 200,44 239,84 204,128 76,128 41,84" fill="none" stroke="#e5edf2" strokeWidth="1.6" opacity=".34" />
        <g clipPath="url(#soloPlatformClip)">
          <polygon points="32,84 118,38 76,134 32,112" fill="#ffffff" opacity=".09" />
          <polygon points="168,38 248,84 208,134 188,70" fill="#ffffff" opacity=".045" />
          <path d="M41 84 L76 128 H204 L239 84" fill="none" stroke="#000" strokeWidth="2" opacity=".5" />
        </g>
      </g>

      <Tree x={72} y={55} s={.78} dark />
      <Tree x={208} y={55} s={.78} dark />
      <Building x={82} y={76} w={27} h={42} roof={25} />
      <Building x={171} y={76} w={27} h={42} roof={25} />
      <Building x={122} y={62} w={36} h={58} roof={39} main />
      <Building x={55} y={101} w={21} h={27} roof={17} />
      <Building x={204} y={101} w={21} h={27} roof={17} />

      <g>
        <polygon points="112,134 126,116 154,116 168,134" fill="#39434e" />
        <polygon points="112,134 126,116 154,116 168,134" fill="url(#darkStoneTexture)" />
        <path d="M119 128 H161 M124 122 H156" stroke="#cbd5e1" strokeWidth="1.2" opacity=".42" />
        <path d="M126 116 L112 134 M154 116 L168 134" stroke="#e2e8f0" strokeWidth="1.4" opacity=".5" />
      </g>
      <Tree x={48} y={105} s={.6} dark />
      <Tree x={232} y={105} s={.6} dark />
      <Lamp x={100} y={130} s={.68} dark />
      <Lamp x={180} y={130} s={.68} dark />
      <path d="M72 134 H208" stroke="#f8fafc" strokeWidth="1.8" opacity=".38" />
    </svg>
  );
}

export default function CityArt({ variant }: { variant: string }) {
  return variant === 'Semarang' ? <SemarangArt /> : <SoloArt />;
}
