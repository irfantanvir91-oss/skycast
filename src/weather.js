// Data layer for SkyCast.
// Uses Open-Meteo (https://open-meteo.com) — free, no API key required.
// Rewritten by Irfan Tanvir 91 (original app used OpenWeatherMap with a hard-coded key).

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export const DEFAULT_PLACE = {
  id: "kuwait-city",
  name: "Kuwait City",
  admin1: "Al Asimah",
  country: "Kuwait",
  latitude: 29.3697,
  longitude: 47.9783,
};

/** WMO weather codes → label + icon family. */
const CODES = {
  0: ["Clear sky", "clear"],
  1: ["Mainly clear", "partly"],
  2: ["Partly cloudy", "partly"],
  3: ["Overcast", "cloud"],
  45: ["Fog", "fog"],
  48: ["Freezing fog", "fog"],
  51: ["Light drizzle", "drizzle"],
  53: ["Drizzle", "drizzle"],
  55: ["Dense drizzle", "drizzle"],
  56: ["Freezing drizzle", "drizzle"],
  57: ["Freezing drizzle", "drizzle"],
  61: ["Light rain", "rain"],
  63: ["Rain", "rain"],
  65: ["Heavy rain", "rain"],
  66: ["Freezing rain", "rain"],
  67: ["Freezing rain", "rain"],
  71: ["Light snow", "snow"],
  73: ["Snow", "snow"],
  75: ["Heavy snow", "snow"],
  77: ["Snow grains", "snow"],
  80: ["Light showers", "rain"],
  81: ["Showers", "rain"],
  82: ["Violent showers", "rain"],
  85: ["Snow showers", "snow"],
  86: ["Snow showers", "snow"],
  95: ["Thunderstorm", "thunder"],
  96: ["Thunderstorm, hail", "thunder"],
  99: ["Thunderstorm, hail", "thunder"],
};

export function describeCode(code) {
  const [label, icon] = CODES[code] || ["Unknown", "cloud"];
  return { label, icon };
}

const COMPASS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
export function compass(deg) {
  return COMPASS[Math.round(deg / 45) % 8];
}

export async function searchCities(query, signal) {
  const url = `${GEO_URL}?name=${encodeURIComponent(query)}&count=6&language=en&format=json`;
  const res = await fetch(url, { signal });
  if (!res.ok) throw new Error("City search failed");
  const json = await res.json();
  return (json.results || []).map((r) => ({
    id: `${r.id}`,
    name: r.name,
    admin1: r.admin1 || "",
    country: r.country || "",
    countryCode: r.country_code || "",
    latitude: r.latitude,
    longitude: r.longitude,
  }));
}

export async function fetchWeather(place, signal) {
  const params = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure",
    hourly: "temperature_2m,weather_code,precipitation_probability",
    daily:
      "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,uv_index_max,sunrise,sunset",
    timezone: "auto",
    forecast_days: "7",
    wind_speed_unit: "kmh",
  });

  const res = await fetch(`${FORECAST_URL}?${params}`, { signal });
  if (!res.ok) throw new Error("Weather service unavailable");
  const json = await res.json();

  const c = json.current;
  const d = json.daily;
  const h = json.hourly;

  // Index of the current hour inside the hourly arrays
  const hourKey = c.time.slice(0, 13) + ":00";
  let start = h.time.findIndex((t) => t.slice(0, 13) + ":00" === hourKey);
  if (start < 0) start = 0;

  // Sunrise / sunset per calendar day — used to give each hour a day or night icon
  const sunByDate = {};
  d.time.forEach((date, i) => {
    sunByDate[date] = { sunrise: d.sunrise[i], sunset: d.sunset[i] };
  });

  const hourly = h.time.slice(start, start + 24).map((time, i) => {
    const sun = sunByDate[time.slice(0, 10)];
    return {
      time,
      temp: h.temperature_2m[start + i],
      code: h.weather_code[start + i],
      pop: h.precipitation_probability[start + i] ?? 0,
      isDay: sun ? time >= sun.sunrise && time < sun.sunset : c.is_day === 1,
    };
  });

  const daily = d.time.map((date, i) => ({
    date,
    code: d.weather_code[i],
    max: d.temperature_2m_max[i],
    min: d.temperature_2m_min[i],
    pop: d.precipitation_probability_max[i] ?? 0,
    uv: d.uv_index_max[i] ?? 0,
    sunrise: d.sunrise[i],
    sunset: d.sunset[i],
  }));

  return {
    timezone: json.timezone,
    utcOffsetSeconds: json.utc_offset_seconds,
    current: {
      time: c.time,
      temp: c.temperature_2m,
      feels: c.apparent_temperature,
      humidity: c.relative_humidity_2m,
      wind: c.wind_speed_10m,
      windDir: c.wind_direction_10m,
      pressure: c.surface_pressure,
      code: c.weather_code,
      isDay: c.is_day === 1,
    },
    hourly,
    daily,
  };
}

export const toF = (c) => c * 1.8 + 32;
export const formatTemp = (celsius, unit, digits = 0) => {
  const v = unit === "F" ? toF(celsius) : celsius;
  return `${Math.round(v)}°`;
};
export const formatWind = (kmh, unit) =>
  unit === "F" ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`;

/** Local time of the searched place, using the IANA timezone returned by the API. */
export function placeTime(timezone, date = new Date()) {
  try {
    return {
      time: new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(date),
      date: new Intl.DateTimeFormat("en-GB", {
        timeZone: timezone,
        weekday: "long",
        day: "numeric",
        month: "long",
      }).format(date),
    };
  } catch {
    return { time: "", date: "" };
  }
}

export function dayLabel(isoDate, index) {
  if (index === 0) return "Today";
  if (index === 1) return "Tomorrow";
  const d = new Date(isoDate + "T12:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short" });
}

export function hourLabel(isoTime, index) {
  if (index === 0) return "Now";
  return isoTime.slice(11, 16);
}

export function localTimeLabel(isoTime) {
  return isoTime.slice(11, 16);
}
