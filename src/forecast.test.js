import { readdirSync } from 'fs';
import { toDays } from './forecast';
import { SYMBOLS } from './symbols';

const HOUR = 60 * 60 * 1000;
const START = Date.parse('2026-12-29T09:00:00Z');

// Des relevés comme ceux du service, avec 1 mm de pluie par heure :
// toutes les heures pendant 63 heures, puis toutes les six heures.
const step = (hour) => ({
    time: new Date(START + hour * HOUR).toISOString(),
    data: {
        instant: { details: { air_temperature: -0, relative_humidity: 88.7, wind_speed: 10, air_pressure_at_sea_level: 1023.7 } },
        ...(hour < 63 && { next_1_hours: { summary: { symbol_code: 'rain' }, details: { precipitation_amount: 1 } } }),
        next_6_hours: { summary: { symbol_code: 'rain' }, details: { precipitation_amount: 6 } },
    },
});
const timeseries = [];
for (let hour = 0; hour <= 219; hour += hour < 63 ? 1 : 6) timeseries.push(step(hour));

const days = toDays({ properties: { timeseries } });

test('garde cinq jours de suite, à partir du premier relevé', () => {
    const expected = [0, 1, 2, 3, 4].map((day) => new Date(START + day * 24 * HOUR).toLocaleDateString('fr-FR'));
    expect(days.map(({ id }) => id)).toEqual(expected);
});

test('choisit le relevé de midi, heure de Paris', () => {
    expect(days[1].date.toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris' })).toBe('12:00:00');
});

test('convertit et arrondit les mesures', () => {
    expect(days[1]).toMatchObject({ temperature: 0, humidity: 89, wind: 36, pressure: 1024, symbol: 'rain' });
});

test('ne compte jamais deux fois la même pluie', () => {
    const hours = days.flatMap((day) => day.hours);
    expect(new Set(hours.map(({ date }) => date.getTime())).size).toBe(hours.length);
    hours.forEach(({ rain }) => expect(rain).toBeCloseTo(1));
});

test('chaque icône a son texte en français', () => {
    const icons = readdirSync('public/icons').filter((file) => file.endsWith('.svg'));
    const codes = icons.map((file) => file.replace(/(_day|_night)?\.svg$/, ''));
    expect(new Set(codes)).toEqual(new Set(Object.keys(SYMBOLS)));
});
