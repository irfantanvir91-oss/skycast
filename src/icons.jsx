import { describeCode } from "./weather.js";

/* ------------------------------------------------------------------ */
/*  Brand mark                                                        */
/* ------------------------------------------------------------------ */
export function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lg-sun" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffd166" />
          <stop offset="1" stopColor="#ff9f43" />
        </linearGradient>
        <linearGradient id="lg-cloud" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#cfe0ec" />
        </linearGradient>
      </defs>
      <circle cx="26" cy="26" r="11" fill="url(#lg-sun)" />
      <g fill="url(#lg-cloud)">
        <circle cx="26" cy="43" r="9" />
        <circle cx="38" cy="37" r="12" />
        <circle cx="48" cy="44" r="8" />
        <rect x="24" y="43" width="27" height="10" rx="5" />
      </g>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Weather icons (WMO code -> family)                                */
/* ------------------------------------------------------------------ */
function Cloud({ x = 0, y = 0, scale = 1, opacity = 1 }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} fill="url(#wi-cloud)" opacity={opacity}>
      <circle cx="24" cy="38" r="10" />
      <circle cx="36" cy="31" r="13" />
      <circle cx="48" cy="39" r="9" />
      <rect x="22" y="37" width="29" height="12" rx="6" />
    </g>
  );
}

function Rays({ cx = 32, cy = 30, r = 15 }) {
  const lines = [];
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const x1 = cx + Math.cos(a) * (r + 3);
    const y1 = cy + Math.sin(a) * (r + 3);
    const x2 = cx + Math.cos(a) * (r + 7.5);
    const y2 = cy + Math.sin(a) * (r + 7.5);
    lines.push(
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke="#ffd166"
        strokeWidth="3"
        strokeLinecap="round"
      />
    );
  }
  return <g>{lines}</g>;
}

function Drops({ color = "#6ec1ff" }) {
  return (
    <g fill={color}>
      <path d="M24 52c-2.2 3.2-3.4 5-3.4 6.4a3.4 3.4 0 0 0 6.8 0c0-1.4-1.2-3.2-3.4-6.4Z" />
      <path d="M36 54c-2.2 3.2-3.4 5-3.4 6.4a3.4 3.4 0 0 0 6.8 0c0-1.4-1.2-3.2-3.4-6.4Z" />
      <path d="M48 52c-2.2 3.2-3.4 5-3.4 6.4a3.4 3.4 0 0 0 6.8 0c0-1.4-1.2-3.2-3.4-6.4Z" />
    </g>
  );
}

function Snowflakes() {
  const flake = (x, y) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`} stroke="#cfe9ff" strokeWidth="2" strokeLinecap="round">
      <line x1="-4" y1="0" x2="4" y2="0" />
      <line x1="0" y1="-4" x2="0" y2="4" />
      <line x1="-2.8" y1="-2.8" x2="2.8" y2="2.8" />
      <line x1="-2.8" y1="2.8" x2="2.8" y2="-2.8" />
    </g>
  );
  return (
    <g>
      {flake(24, 57)}
      {flake(36, 60)}
      {flake(48, 57)}
    </g>
  );
}

export function WeatherIcon({ code, isDay = true, size = 64 }) {
  const { icon } = describeCode(code);
  const common = (
    <defs>
      <linearGradient id="wi-cloud" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset="1" stopColor="#c9d9e6" />
      </linearGradient>
      <linearGradient id="wi-sun" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ffd166" />
        <stop offset="1" stopColor="#ff9f43" />
      </linearGradient>
      <linearGradient id="wi-moon" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2f6ff" />
        <stop offset="1" stopColor="#a9c1f5" />
      </linearGradient>
    </defs>
  );

  let body;
  switch (icon) {
    case "clear":
      body = isDay ? (
        <g>
          <Rays cx={32} cy={32} r={13} />
          <circle cx="32" cy="32" r="13" fill="url(#wi-sun)" />
        </g>
      ) : (
        <g>
          <path
            d="M40 12a22 22 0 1 0 12 34 18 18 0 0 1-12-34Z"
            fill="url(#wi-moon)"
            transform="translate(-2 4)"
          />
          <circle cx="46" cy="18" r="2" fill="#f2f6ff" />
          <circle cx="53" cy="27" r="1.4" fill="#f2f6ff" />
        </g>
      );
      break;
    case "partly":
      body = isDay ? (
        <g>
          <circle cx="24" cy="24" r="11" fill="url(#wi-sun)" />
          <g transform="translate(4 8)">
            <Cloud />
          </g>
        </g>
      ) : (
        <g>
          <path d="M30 12a15 15 0 1 0 9 24 12 12 0 0 1-9-24Z" fill="url(#wi-moon)" />
          <g transform="translate(4 8)">
            <Cloud />
          </g>
        </g>
      );
      break;
    case "cloud":
      body = (
        <g transform="translate(0 2)">
          <Cloud x={-2} y={-2} opacity={0.55} />
          <Cloud />
        </g>
      );
      break;
    case "fog":
      body = (
        <g>
          <g transform="translate(0 -6)">
            <Cloud />
          </g>
          <g stroke="#b9c7d4" strokeWidth="3" strokeLinecap="round">
            <line x1="14" y1="48" x2="50" y2="48" />
            <line x1="18" y1="55" x2="46" y2="55" />
            <line x1="22" y1="62" x2="42" y2="62" />
          </g>
        </g>
      );
      break;
    case "drizzle":
      body = (
        <g>
          <g transform="translate(0 -4)">
            <Cloud />
          </g>
          <g fill="#6ec1ff">
            <path d="M24 46c-1.6 2.4-2.5 3.7-2.5 4.8a2.5 2.5 0 0 0 5 0c0-1.1-.9-2.4-2.5-4.8Z" />
            <path d="M40 46c-1.6 2.4-2.5 3.7-2.5 4.8a2.5 2.5 0 0 0 5 0c0-1.1-.9-2.4-2.5-4.8Z" />
          </g>
        </g>
      );
      break;
    case "rain":
      body = (
        <g>
          <g transform="translate(0 -6)">
            <Cloud />
          </g>
          <Drops />
        </g>
      );
      break;
    case "snow":
      body = (
        <g>
          <g transform="translate(0 -6)">
            <Cloud />
          </g>
          <Snowflakes />
        </g>
      );
      break;
    case "thunder":
      body = (
        <g>
          <g transform="translate(0 -6)">
            <Cloud />
          </g>
          <path d="M34 40l-9 13h7l-3 10 12-15h-7l4-8Z" fill="#f7c948" />
        </g>
      );
      break;
    default:
      body = <Cloud />;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      {common}
      {body}
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Small UI icons                                                    */
/* ------------------------------------------------------------------ */
const stroke = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" };

export const SearchIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <circle cx="11" cy="11" r="7" />
    <line x1="16.5" y1="16.5" x2="21" y2="21" />
  </svg>
);

export const PinIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const CrosshairIcon = ({ size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <circle cx="12" cy="12" r="7" />
    <line x1="12" y1="2" x2="12" y2="6" />
    <line x1="12" y1="18" x2="12" y2="22" />
    <line x1="2" y1="12" x2="6" y2="12" />
    <line x1="18" y1="12" x2="22" y2="12" />
    <circle cx="12" cy="12" r="2" fill="currentColor" stroke="none" />
  </svg>
);

export const DropIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M12 3c3.5 4.6 6 7.9 6 11a6 6 0 0 1-12 0c0-3.1 2.5-6.4 6-11Z" />
  </svg>
);

export const WindIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M3 8h11a3 3 0 1 0-3-3" />
    <path d="M3 12h16a3 3 0 1 1-3 3" />
    <path d="M3 16h8" />
  </svg>
);

export const GaugeIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M4 17a8 8 0 1 1 16 0" />
    <line x1="12" y1="17" x2="16" y2="11" />
    <circle cx="12" cy="17" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const SunIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <circle cx="12" cy="12" r="4" />
    <line x1="12" y1="2.5" x2="12" y2="5" />
    <line x1="12" y1="19" x2="12" y2="21.5" />
    <line x1="2.5" y1="12" x2="5" y2="12" />
    <line x1="19" y1="12" x2="21.5" y2="12" />
    <line x1="5.3" y1="5.3" x2="7" y2="7" />
    <line x1="17" y1="17" x2="18.7" y2="18.7" />
    <line x1="5.3" y1="18.7" x2="7" y2="17" />
    <line x1="17" y1="7" x2="18.7" y2="5.3" />
  </svg>
);

export const UmbrellaIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M12 12v7a2.5 2.5 0 0 0 5 0" />
    <path d="M3 12a9 9 0 0 1 18 0Z" />
  </svg>
);

export const ThermoIcon = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...stroke}>
    <path d="M10 14V5a2 2 0 1 1 4 0v9a4 4 0 1 1-4 0Z" />
    <line x1="12" y1="9" x2="12" y2="16" />
  </svg>
);
