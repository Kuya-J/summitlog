import { useState, useEffect, useCallback } from 'react'
import {
  Sun,
  CloudSun,
  Cloud,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudLightning,
  Wind,
  Droplets,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react'

const CACHE_TTL_MS = 30 * 60 * 1000

const WMO_WEATHER = {
  0: { label: 'Clear Sky', shortLabel: 'Clear', Icon: Sun },
  1: { label: 'Mainly Clear', shortLabel: 'Clear', Icon: CloudSun },
  2: { label: 'Partly Cloudy', shortLabel: 'Cloudy', Icon: CloudSun },
  3: { label: 'Overcast', shortLabel: 'Overcast', Icon: Cloud },
  45: { label: 'Foggy', shortLabel: 'Foggy', Icon: CloudFog },
  48: { label: 'Rime Fog', shortLabel: 'Foggy', Icon: CloudFog },
  51: { label: 'Light Drizzle', shortLabel: 'Drizzle', Icon: CloudDrizzle },
  53: { label: 'Drizzle', shortLabel: 'Drizzle', Icon: CloudDrizzle },
  55: { label: 'Dense Drizzle', shortLabel: 'Drizzle', Icon: CloudDrizzle },
  61: { label: 'Light Rain', shortLabel: 'Light Rain', Icon: CloudRain },
  63: { label: 'Moderate Rain', shortLabel: 'Rainy', Icon: CloudRain },
  65: { label: 'Heavy Rain', shortLabel: 'Heavy Rain', Icon: CloudRain },
  80: { label: 'Rain Showers', shortLabel: 'Showers', Icon: CloudRain },
  81: { label: 'Heavy Showers', shortLabel: 'Showers', Icon: CloudRain },
  82: { label: 'Violent Showers', shortLabel: 'Heavy Rain', Icon: CloudRain },
  95: { label: 'Thunderstorm', shortLabel: 'Storm', Icon: CloudLightning },
  96: { label: 'Storm & Hail', shortLabel: 'Storm', Icon: CloudLightning },
  99: { label: 'Severe Storm', shortLabel: 'Storm', Icon: CloudLightning },
}

function getWeatherMeta(code) {
  return WMO_WEATHER[code] || { label: 'Cloudy', shortLabel: 'Cloudy', Icon: Cloud }
}

function buildSearchCandidates(name, location, mapLocation) {
  const candidates = []
  const add = (val) => {
    const clean = String(val || '').trim()
    if (clean && !candidates.includes(clean)) candidates.push(clean)
  }

  if (name) {
    add(name.replace(/^Mt\.?\s+/i, 'Mount '))
    add(name)
  }
  if (location) {
    location
      .split(/[,/|]/)
      .map((part) => part.replace(/\bPhilippines\b/i, '').trim())
      .filter((part) => part.length >= 3)
      .forEach(add)
  }
  if (mapLocation) {
    mapLocation
      .split(/[,/|]/)
      .map((part) => part.replace(/\bPhilippines\b/i, '').trim())
      .filter((part) => part.length >= 3)
      .forEach(add)
  }
  return candidates
}

async function resolveCoordinates(mountain, signal) {
  const lat = Number(mountain?.latitude ?? mountain?.lat)
  const lng = Number(mountain?.longitude ?? mountain?.lng)
  if (Number.isFinite(lat) && Number.isFinite(lng) && lat !== 0 && lng !== 0) {
    return {
      latitude: lat,
      longitude: lng,
      placeLabel: mountain.location || mountain.name,
    }
  }

  const candidates = buildSearchCandidates(
    mountain?.name,
    mountain?.location,
    mountain?.mapLocation
  )

  for (const query of candidates) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
      query
    )}&count=1&language=en&format=json&countryCode=PH`
    const res = await fetch(url, { signal })
    if (!res.ok) continue
    const data = await res.json()
    const match = data?.results?.[0]
    if (match && Number.isFinite(match.latitude) && Number.isFinite(match.longitude)) {
      const label = [match.name, match.admin1].filter(Boolean).join(', ')
      return {
        latitude: match.latitude,
        longitude: match.longitude,
        placeLabel: label || query,
      }
    }
  }

  return null
}

function getTrailAdvisory(current, todayRainChance) {
  const code = Number(current?.weather_code ?? 0)
  const wind = Number(current?.wind_speed_10m ?? 0)
  const rain = Number(todayRainChance ?? 0)

  if (code >= 95) {
    return {
      caution: true,
      badge: 'Storm Alert',
      text: 'Thunderstorm expected — consider rescheduling your climb.',
    }
  }
  if (rain >= 65 || code >= 61) {
    return {
      caution: true,
      badge: 'Rainy Trail',
      text: 'High chance of rain — bring waterproof gear and expect muddy trails.',
    }
  }
  if (wind >= 30) {
    return {
      caution: true,
      badge: 'Windy Ridge',
      text: 'Strong summit winds — pack a windbreaker and secure loose gear.',
    }
  }
  if (rain >= 35 || code >= 45) {
    return {
      caution: false,
      badge: 'Fair Weather',
      text: 'Cloudy or light showers possible — bring a light rain jacket.',
    }
  }
  return {
    caution: false,
    badge: 'Good to Hike',
    text: 'Clear, favorable weather — great chance for a summit clearing.',
  }
}

function formatDayLabel(isoDate, index) {
  if (index === 0) return 'Today'
  if (index === 1) return 'Tomorrow'
  try {
    return new Date(`${isoDate}T00:00:00+08:00`).toLocaleDateString('en-PH', {
      weekday: 'short',
    })
  } catch {
    return isoDate
  }
}

export default function MountainWeatherCard({ mountain }) {
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  const mountainKey = mountain?.id || mountain?.name || ''
  const cacheKey = mountainKey ? `summitlog:weather:v1:${mountainKey}` : ''

  const fetchWeather = useCallback(
    async (bypassCache = false, signal) => {
      if (!mountain) return
      setLoading(true)
      setError(false)

      if (!bypassCache && cacheKey) {
        try {
          const cachedRaw = sessionStorage.getItem(cacheKey)
          if (cachedRaw) {
            const cached = JSON.parse(cachedRaw)
            if (cached?.ts && Date.now() - cached.ts < CACHE_TTL_MS && cached.payload) {
              setWeather(cached.payload)
              setLoading(false)
              return
            }
          }
        } catch {
          // Ignore storage read errors
        }
      }

      try {
        const coords = await resolveCoordinates(mountain, signal)
        if (!coords) {
          setError(true)
          setLoading(false)
          return
        }

        const forecastUrl =
          `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}` +
          '&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m' +
          '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max' +
          '&timezone=Asia%2FManila&forecast_days=3'

        const res = await fetch(forecastUrl, { signal })
        if (!res.ok) throw new Error('Forecast unavailable')
        const data = await res.json()

        const days = (data?.daily?.time || []).slice(0, 3).map((date, idx) => ({
          date,
          code: data.daily.weather_code?.[idx] ?? 0,
          maxTemp: Math.round(data.daily.temperature_2m_max?.[idx] ?? 0),
          minTemp: Math.round(data.daily.temperature_2m_min?.[idx] ?? 0),
          rainChance: Math.round(data.daily.precipitation_probability_max?.[idx] ?? 0),
        }))

        const payload = {
          placeLabel: coords.placeLabel,
          current: data.current,
          days,
          updatedAt: new Date().toLocaleTimeString('en-PH', {
            hour: 'numeric',
            minute: '2-digit',
          }),
        }

        setWeather(payload)
        if (cacheKey) {
          try {
            sessionStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), payload }))
          } catch {
            // Ignore storage quota errors
          }
        }
      } catch (err) {
        if (err?.name !== 'AbortError') {
          setError(true)
        }
      } finally {
        setLoading(false)
      }
    },
    [mountain, cacheKey]
  )

  useEffect(() => {
    const controller = new AbortController()
    fetchWeather(false, controller.signal)
    return () => controller.abort()
  }, [fetchWeather])

  if (loading) {
    return (
      <div className="card px-4 sm:px-6 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 animate-pulse mb-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800" />
          <div className="space-y-1.5">
            <div className="h-5 w-28 rounded bg-slate-200 dark:bg-slate-800" />
            <div className="h-3 w-40 rounded bg-slate-100 dark:bg-slate-800/70" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-9 w-24 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-9 w-24 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
          <div className="h-9 w-24 rounded-xl bg-slate-100 dark:bg-slate-800/70" />
        </div>
      </div>
    )
  }

  if (error || !weather?.current) {
    return (
      <div className="card px-4 sm:px-6 py-3.5 mb-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <Cloud className="h-4 w-4 text-slate-400 shrink-0" aria-hidden="true" />
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 truncate">
            Live trail weather is temporarily unavailable for this peak.
          </p>
        </div>
        <button
          type="button"
          onClick={() => fetchWeather(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-semibold text-forest-900 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="h-3 w-3" aria-hidden="true" />
          <span>Retry</span>
        </button>
      </div>
    )
  }

  const currentMeta = getWeatherMeta(weather.current.weather_code)
  const CurrentIcon = currentMeta.Icon
  const currentTemp = Math.round(weather.current.temperature_2m ?? 0)
  const feelsLike = Math.round(weather.current.apparent_temperature ?? currentTemp)
  const windSpeed = Math.round(weather.current.wind_speed_10m ?? 0)
  const humidity = Math.round(weather.current.relative_humidity_2m ?? 0)
  const todayRainChance = weather.days?.[0]?.rainChance ?? 0
  const advisory = getTrailAdvisory(weather.current, todayRainChance)

  return (
    <div className="card overflow-hidden mb-6">
      {/* Compact Single-Row Horizontal Strip on Desktop / 2-Row on Mobile */}
      <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-gradient-to-r from-forest-500/[0.04] via-transparent to-sunrise-500/[0.03] dark:from-sunrise-500/[0.06] dark:via-transparent dark:to-transparent flex flex-col lg:flex-row lg:items-center justify-between gap-3.5 lg:gap-6">
        {/* Left: Live Current Temp + Condition + Location */}
        <div className="flex items-center justify-between lg:justify-start gap-3.5 min-w-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-white dark:bg-slate-800/90 shadow-sm ring-1 ring-slate-200/70 dark:ring-slate-700/70 flex items-center justify-center text-sunrise-500 dark:text-sunrise-400 shrink-0">
              <CurrentIcon className="h-5 w-5 stroke-[1.75]" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex items-baseline gap-2">
                <span className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-forest-950 dark:text-white leading-none">
                  {currentTemp}°C
                </span>
                <span className="text-xs font-semibold text-forest-800 dark:text-slate-200 truncate">
                  {currentMeta.label}
                </span>
                <span className="hidden sm:inline text-[11px] text-slate-400">
                  · Feels {feelsLike}°
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                <span className="relative flex h-1.5 w-1.5 shrink-0">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-forest-500 dark:bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-forest-600 dark:bg-emerald-400" />
                </span>
                <span className="font-semibold text-forest-700 dark:text-emerald-400 shrink-0">
                  Live
                </span>
                <span className="truncate">{weather.placeLabel}</span>
              </div>
            </div>
          </div>

          {/* Mobile Refresh Button */}
          <button
            type="button"
            onClick={() => fetchWeather(true)}
            title={`Updated ${weather.updatedAt} PHT`}
            aria-label="Refresh weather forecast"
            className="lg:hidden p-2 rounded-full text-slate-400 hover:text-forest-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>

        {/* Center: Clear Plain-English Metrics */}
        <div className="grid grid-cols-3 lg:flex items-center gap-2 sm:gap-5 text-xs border-y lg:border-y-0 lg:border-x border-slate-200/70 dark:border-slate-800 py-2.5 lg:py-0 lg:px-5 shrink-0">
          <div className="flex flex-col lg:items-start items-center">
            <span className="text-[10px] font-medium text-slate-400">Rain Chance</span>
            <span className="inline-flex items-center gap-1 font-mono font-bold text-forest-950 dark:text-slate-100 mt-0.5">
              <Droplets className="h-3 w-3 text-forest-600 dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>{todayRainChance}%</span>
            </span>
          </div>
          <div className="flex flex-col lg:items-start items-center">
            <span className="text-[10px] font-medium text-slate-400">Wind</span>
            <span className="inline-flex items-center gap-1 font-mono font-bold text-forest-950 dark:text-slate-100 mt-0.5">
              <Wind className="h-3 w-3 text-sunrise-500 shrink-0" aria-hidden="true" />
              <span>{windSpeed}</span>
              <span className="text-[10px] font-sans font-normal text-slate-400">km/h</span>
            </span>
          </div>
          <div className="flex flex-col lg:items-start items-center">
            <span className="text-[10px] font-medium text-slate-400">Humidity</span>
            <span className="font-mono font-bold text-forest-950 dark:text-slate-100 mt-0.5">
              {humidity}%
            </span>
          </div>
        </div>

        {/* Right: Clear 3-Day Forecast Pills + Desktop Refresh */}
        <div className="flex items-center justify-between lg:justify-end gap-2 shrink-0">
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2 flex-1 lg:flex-initial">
            {weather.days?.map((day, idx) => {
              const meta = getWeatherMeta(day.code)
              const DayIcon = meta.Icon
              const isToday = idx === 0
              return (
                <div
                  key={day.date}
                  className={`px-2.5 py-2 rounded-xl text-center ${
                    isToday
                      ? 'bg-slate-100/90 dark:bg-white/[0.06]'
                      : 'bg-slate-50/70 dark:bg-white/[0.02]'
                  }`}
                >
                  <p className="text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {formatDayLabel(day.date, idx)}
                  </p>
                  <div className="flex items-center justify-center gap-1 my-1">
                    <DayIcon
                      className="h-3.5 w-3.5 text-sunrise-500 dark:text-sunrise-400 shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-[10px] font-medium text-forest-800 dark:text-slate-300 truncate">
                      {meta.shortLabel}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] font-bold text-forest-950 dark:text-slate-100 whitespace-nowrap">
                    {day.maxTemp}°
                    <span className="font-normal text-slate-400">/{day.minTemp}°</span>
                  </p>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={() => fetchWeather(true)}
            title={`Updated ${weather.updatedAt} PHT — Click to refresh`}
            aria-label="Refresh weather forecast"
            className="hidden lg:inline-flex p-2 rounded-full text-slate-400 hover:text-forest-800 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Trail Advisory Bar (clean icon + full wrapped advice) */}
      <div
        className={`px-4 sm:px-6 py-2.5 flex items-start gap-2 text-xs border-t ${
          advisory.caution
            ? 'bg-sunrise-500/[0.07] text-sunrise-900 dark:text-sunrise-200 border-sunrise-500/15'
            : 'bg-forest-500/[0.05] dark:bg-emerald-500/[0.07] text-forest-800 dark:text-emerald-200 border-slate-200/60 dark:border-slate-800/80'
        }`}
      >
        {advisory.caution ? (
          <AlertTriangle
            className="h-3.5 w-3.5 text-sunrise-600 dark:text-sunrise-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        ) : (
          <CheckCircle2
            className="h-3.5 w-3.5 text-forest-600 dark:text-emerald-400 shrink-0 mt-0.5"
            aria-hidden="true"
          />
        )}
        <span className="leading-relaxed">{advisory.text}</span>
      </div>
    </div>
  )
}
