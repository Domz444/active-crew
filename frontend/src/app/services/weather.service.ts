import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, catchError, map, of } from 'rxjs';

export interface WeatherInfo {
  emoji: string;
  label: string;
  maxTemp: number;
  minTemp: number;
}

interface OpenMeteoResponse {
  daily?: {
    time: string[];
    weathercode: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
  };
}

const WMO_CODES: Record<number, { label: string; emoji: string }> = {
  0: { label: 'Clear sky', emoji: '☀️' },
  1: { label: 'Mostly clear', emoji: '🌤️' },
  2: { label: 'Partly cloudy', emoji: '⛅' },
  3: { label: 'Overcast', emoji: '☁️' },
  45: { label: 'Fog', emoji: '🌫️' },
  48: { label: 'Fog', emoji: '🌫️' },
  51: { label: 'Light drizzle', emoji: '🌦️' },
  53: { label: 'Drizzle', emoji: '🌦️' },
  55: { label: 'Dense drizzle', emoji: '🌦️' },
  61: { label: 'Light rain', emoji: '🌧️' },
  63: { label: 'Rain', emoji: '🌧️' },
  65: { label: 'Heavy rain', emoji: '🌧️' },
  71: { label: 'Light snow', emoji: '🌨️' },
  73: { label: 'Snow', emoji: '🌨️' },
  75: { label: 'Heavy snow', emoji: '🌨️' },
  80: { label: 'Rain showers', emoji: '🌦️' },
  81: { label: 'Rain showers', emoji: '🌦️' },
  82: { label: 'Violent showers', emoji: '⛈️' },
  95: { label: 'Thunderstorm', emoji: '⛈️' },
  96: { label: 'Thunderstorm with hail', emoji: '⛈️' },
  99: { label: 'Thunderstorm with hail', emoji: '⛈️' },
};

@Injectable({ providedIn: 'root' })
export class WeatherService {
  constructor(private http: HttpClient) {}

  getForecastFor(lat: number, lng: number, dateTimeIso: string): Observable<WeatherInfo | null> {
    const date = dateTimeIso.slice(0, 10);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&daily=weathercode,temperature_2m_max,temperature_2m_min&timezone=auto`;

    return this.http.get<OpenMeteoResponse>(url).pipe(
      map(res => {
        const idx = res.daily?.time?.indexOf(date) ?? -1;
        if (idx < 0 || !res.daily) return null;
        const code = res.daily.weathercode[idx];
        const info = WMO_CODES[code] ?? { label: 'Unknown', emoji: '🌡️' };
        return {
          emoji: info.emoji,
          label: info.label,
          maxTemp: res.daily.temperature_2m_max[idx],
          minTemp: res.daily.temperature_2m_min[idx],
        };
      }),
      catchError(() => of(null))
    );
  }
}
