import type { MaterialIconName, WeatherData } from '../types';

function mapWeatherCode(code: number): { condition: string; icon: MaterialIconName } {
  if (code === 0) return { condition: 'Clear sky', icon: 'weather-sunny' };
  if (code === 1 || code === 2) return { condition: 'Partly cloudy', icon: 'weather-partly-cloudy' };
  if (code === 3) return { condition: 'Overcast', icon: 'weather-cloudy' };
  if (code >= 45 && code <= 48) return { condition: 'Foggy', icon: 'weather-fog' };
  if (code >= 51 && code <= 57) return { condition: 'Light drizzle', icon: 'weather-rainy' };
  if (code >= 61 && code <= 67) return { condition: 'Rainfall', icon: 'weather-pouring' };
  if (code >= 71 && code <= 77) return { condition: 'Snowfall', icon: 'weather-snowy' };
  if (code >= 80 && code <= 82) return { condition: 'Rain showers', icon: 'weather-pouring' };
  if (code >= 95) return { condition: 'Thunderstorm', icon: 'weather-lightning-rainy' };
  return { condition: 'Pleasant', icon: 'weather-partly-cloudy' };
}

export async function fetchWeather(
  lat: number,
  lon: number,
  cityName: string
): Promise<WeatherData> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,rain,weather_code,wind_speed_10m&timezone=auto`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);

    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as {
      current?: {
        temperature_2m?: number;
        relative_humidity_2m?: number;
        precipitation?: number;
        rain?: number;
        weather_code?: number;
        wind_speed_10m?: number;
      };
    };

    const current = data.current;
    if (!current) throw new Error('Missing current weather block');

    const code = Number(current.weather_code ?? 1);
    const mapped = mapWeatherCode(code);
    return {
      temperatureC: Math.round(Number(current.temperature_2m ?? 26)),
      humidityPercent: Math.round(Number(current.relative_humidity_2m ?? 64)),
      rainfallMm: Number((current.rain ?? current.precipitation ?? 0).toFixed(1)),
      windKmh: Math.round(Number(current.wind_speed_10m ?? 9)),
      weatherCode: code,
      condition: mapped.condition,
      icon: mapped.icon,
      cityName,
      updatedAt: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
      isLive: true,
    };
  } catch {
    return {
      temperatureC: 27,
      humidityPercent: 62,
      rainfallMm: 0.4,
      windKmh: 11,
      weatherCode: 2,
      condition: 'Partly cloudy',
      icon: 'weather-partly-cloudy',
      cityName,
      updatedAt: 'Offline estimate',
      isLive: false,
    };
  }
}

export async function getDeviceCoordinates(): Promise<{ lat: number; lon: number; label: string } | null> {
  try {
    const Location = await import('expo-location');
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') return null;
    const pos = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.Balanced,
    });
    const lat = pos.coords.latitude;
    const lon = pos.coords.longitude;
    let label = `Field (${lat.toFixed(2)}, ${lon.toFixed(2)})`;
    try {
      const rev = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
      const first = rev[0];
      if (first) {
        const parts = [first.city || first.district || first.subregion, first.region].filter(Boolean);
        if (parts.length) label = parts.join(', ');
      }
    } catch {
      // Keep coordinate label
    }
    return { lat, lon, label };
  } catch {
    return null;
  }
}
