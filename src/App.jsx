import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DEFAULT_PLACE,
  describeCode,
  searchCities,
  fetchWeather,
  formatTemp,
  formatWind,
  compass,
  placeTime,
  dayLabel,
  hourLabel,
  localTimeLabel,
} from "./weather.js";
import {
  Logo,
  WeatherIcon,
  SearchIcon,
  PinIcon,
  CrosshairIcon,
  DropIcon,
  WindIcon,
  GaugeIcon,
  SunIcon,
  UmbrellaIcon,
  ThermoIcon,
} from "./icons.jsx";

const STORE = {
  place: "skycast:place",
  unit: "skycast:unit",
  recents: "skycast:recents",
};

function read(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}
function write(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage disabled — ignore */
  }
}

export default function App() {
  const [unit, setUnit] = useState(() => read(STORE.unit, "C"));
  const [place, setPlace] = useState(() => read(STORE.place, DEFAULT_PLACE));
  const [recents, setRecents] = useState(() => read(STORE.recents, []));
  const [data, setData] = useState(null);
  const [status, setStatus] = useState("loading");
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [active, setActive] = useState(-1);
  const searchBox = useRef(null);

  /* ---------------- data fetch ---------------- */
  useEffect(() => {
    const ctrl = new AbortController();
    setStatus("loading");
    setError("");
    fetchWeather(place, ctrl.signal)
      .then((d) => {
        setData(d);
        setStatus("ready");
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError("Could not load the weather right now. Check your connection and try again.");
        setStatus("error");
      });
    return () => ctrl.abort();
  }, [place]);

  /* ---------------- city search (debounced) ---------------- */
  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setSuggestions([]);
      setSearching(false);
      return;
    }
    const ctrl = new AbortController();
    setSearching(true);
    const t = setTimeout(() => {
      searchCities(q, ctrl.signal)
        .then((list) => {
          setSuggestions(list);
          setSearching(false);
          setActive(-1);
        })
        .catch((err) => {
          if (err.name === "AbortError") return;
          setSuggestions([]);
          setSearching(false);
        });
    }, 280);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  /* close the dropdown when clicking outside */
  useEffect(() => {
    const onDown = (e) => {
      if (searchBox.current && !searchBox.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  const choosePlace = useCallback((p) => {
    const clean = {
      id: p.id,
      name: p.name,
      admin1: p.admin1 || "",
      country: p.country || "",
      latitude: p.latitude,
      longitude: p.longitude,
    };
    setPlace(clean);
    write(STORE.place, clean);
    setRecents((prev) => {
      const next = [clean, ...prev.filter((x) => x.id !== clean.id)].slice(0, 5);
      write(STORE.recents, next);
      return next;
    });
    setQuery("");
    setSuggestions([]);
    setOpen(false);
  }, []);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser does not support location access.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        choosePlace({
          id: "geo",
          name: "My location",
          admin1: "",
          country: "",
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => setError("Location permission was denied. Search for a city instead.")
    );
  };

  const onKeyDown = (e) => {
    if (!open || suggestions.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % suggestions.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a <= 0 ? suggestions.length - 1 : a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      choosePlace(suggestions[active >= 0 ? active : 0]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  const changeUnit = (u) => {
    setUnit(u);
    write(STORE.unit, u);
  };

  /* ---------------- derived values ---------------- */
  const now = useMemo(() => {
    if (!data) return null;
    const local = placeTime(data.timezone);
    const cur = data.current;
    const today = data.daily[0];
    return {
      ...local,
      desc: describeCode(cur.code),
      sunrise: localTimeLabel(today.sunrise),
      sunset: localTimeLabel(today.sunset),
      today,
    };
  }, [data]);

  const weekRange = useMemo(() => {
    if (!data) return { min: 0, max: 1 };
    const mins = data.daily.map((d) => d.min);
    const maxs = data.daily.map((d) => d.max);
    return { min: Math.min(...mins), max: Math.max(...maxs) };
  }, [data]);

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="./" aria-label="SkyCast home">
          <Logo size={34} />
          <span>
            <span className="brand-name">
              Sky<span className="accent">Cast</span>
            </span>
            <span className="brand-by">by Irfan Tanvir 91</span>
          </span>
        </a>

        <div className="topbar-actions">
          <button type="button" className="btn ghost" onClick={useMyLocation}>
            <CrosshairIcon /> <span className="hide-sm">Use my location</span>
          </button>
          <div className="unit-toggle" role="group" aria-label="Temperature unit">
            <button
              type="button"
              className={unit === "C" ? "on" : ""}
              onClick={() => changeUnit("C")}
              aria-pressed={unit === "C"}
            >
              °C
            </button>
            <button
              type="button"
              className={unit === "F" ? "on" : ""}
              onClick={() => changeUnit("F")}
              aria-pressed={unit === "F"}
            >
              °F
            </button>
          </div>
        </div>
      </header>

      <section className="search-row" ref={searchBox}>
        <div className="search">
          <span className="search-ic">
            <SearchIcon />
          </span>
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
            onKeyDown={onKeyDown}
            placeholder="Search any city or area…"
            aria-label="Search for a city"
            autoComplete="off"
            spellCheck="false"
          />
          {searching && <span className="spinner" aria-hidden="true" />}
          {open && query.trim().length >= 2 && !searching && suggestions.length === 0 && (
            <div className="suggest-empty">No places found for “{query.trim()}”.</div>
          )}
          {open && suggestions.length > 0 && (
            <ul className="suggest" role="listbox">
              {suggestions.map((s, i) => (
                <li key={s.id}>
                  <button
                    type="button"
                    className={i === active ? "active" : ""}
                    onClick={() => choosePlace(s)}
                    onMouseEnter={() => setActive(i)}
                  >
                    <span className="s-name">{s.name}</span>
                    <span className="s-sub">
                      {[s.admin1, s.country].filter(Boolean).join(", ")}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {recents.length > 0 && (
          <div className="recents">
            <span className="recents-label">Recent</span>
            {recents.map((r) => (
              <button
                key={r.id}
                type="button"
                className="chip"
                onClick={() => choosePlace(r)}
              >
                {r.name}
              </button>
            ))}
          </div>
        )}
      </section>

      {status === "error" && (
        <div className="banner error" role="alert">
          {error || "Something went wrong."}
          <button type="button" className="link" onClick={() => setPlace({ ...place })}>
            Try again
          </button>
        </div>
      )}

      {data && now && (
        <>
          <section className={`hero ${data.current.isDay ? "day" : "night"}`}>
            <div className="hero-left">
              <div className="place-line">
                <PinIcon />
                <span>
                  {place.name}
                  {place.admin1 ? `, ${place.admin1}` : ""}
                  {place.country ? ` · ${place.country}` : ""}
                </span>
              </div>
              <div className="time-line">
                {now.time} · {now.date}
                <span className="sun-times">
                  <SunIcon size={14} /> {now.sunrise} <span className="sep">·</span> {now.sunset}
                </span>
              </div>

              <div className="temp-line">
                <div className="temp-big">{formatTemp(data.current.temp, unit)}</div>
                <div className="cond-box">
                  <WeatherIcon code={data.current.code} isDay={data.current.isDay} size={96} />
                  <div>
                    <div className="cond-label">{now.desc.label}</div>
                    <div className="feels">
                      Feels like {formatTemp(data.current.feels, unit)}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="stats">
              <Stat icon={<ThermoIcon />} label="Feels like" value={formatTemp(data.current.feels, unit)} />
              <Stat icon={<DropIcon />} label="Humidity" value={`${Math.round(data.current.humidity)}%`} />
              <Stat
                icon={<WindIcon />}
                label="Wind"
                value={formatWind(data.current.wind, unit)}
                sub={compass(data.current.windDir)}
              />
              <Stat
                icon={<GaugeIcon />}
                label="Pressure"
                value={`${Math.round(data.current.pressure)} hPa`}
              />
              <Stat icon={<SunIcon />} label="UV index" value={Math.round(now.today.uv)} />
              <Stat
                icon={<UmbrellaIcon />}
                label="Rain chance"
                value={`${Math.round(now.today.pop)}%`}
              />
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>Next 24 hours</h2>
              <span className="panel-sub">Hourly temperature &amp; rain chance</span>
            </div>
            <div className="hourly">
              {data.hourly.map((h, i) => (
                <div key={h.time} className={`hour ${i === 0 ? "now" : ""}`}>
                  <div className="h-time">{hourLabel(h.time, i)}</div>
                  <WeatherIcon code={h.code} isDay={h.isDay} size={40} />
                  <div className="h-temp">{formatTemp(h.temp, unit)}</div>
                  <div className="h-pop">{h.pop > 0 ? `${Math.round(h.pop)}%` : "\u00a0"}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="panel">
            <div className="panel-head">
              <h2>7-day forecast</h2>
              <span className="panel-sub">Daily high / low</span>
            </div>
            <div className="daily">
              {data.daily.map((d, i) => {
                const left =
                  ((d.min - weekRange.min) / (weekRange.max - weekRange.min || 1)) * 100;
                const width =
                  ((d.max - d.min) / (weekRange.max - weekRange.min || 1)) * 100;
                return (
                  <div key={d.date} className="day-row">
                    <div className="d-day">{dayLabel(d.date, i)}</div>
                    <div className="d-icon">
                      <WeatherIcon code={d.code} size={36} />
                    </div>
                    <div className="d-pop">{d.pop > 0 ? `${Math.round(d.pop)}%` : ""}</div>
                    <div className="d-min">{formatTemp(d.min, unit)}</div>
                    <div className="d-bar">
                      <span style={{ left: `${left}%`, width: `${Math.max(width, 6)}%` }} />
                    </div>
                    <div className="d-max">{formatTemp(d.max, unit)}</div>
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}

      {!data && status === "loading" && (
        <div className="banner loading">
          <span className="spinner dark" aria-hidden="true" /> Loading weather…
        </div>
      )}

      <footer className="site-footer">
        <span>
          Data from <a href="https://open-meteo.com" target="_blank" rel="noreferrer">Open-Meteo</a>
        </span>
        <span className="dot">·</span>
        <span>
          Designed &amp; developed by <b>Irfan Tanvir 91</b>
        </span>
        <span className="dot">·</span>
        <span className="muted">
          Based on an MIT-licensed template by{" "}
          <a href="https://github.com/gauravghai/weatherApp-Reactjs" target="_blank" rel="noreferrer">
            Gaurav Ghai
          </a>
        </span>
      </footer>
    </div>
  );
}

function Stat({ icon, label, value, sub }) {
  return (
    <div className="stat">
      <div className="stat-top">
        <span className="stat-ic">{icon}</span>
        <span className="stat-label">{label}</span>
      </div>
      <div className="stat-value">
        {value}
        {sub && <span className="stat-sub"> {sub}</span>}
      </div>
    </div>
  );
}
