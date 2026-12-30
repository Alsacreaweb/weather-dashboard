// Met en forme les prévisions de MET Norway pour l'écran.
// La réponse du service : https://api.met.no/weatherapi/locationforecast/2.0/documentation

const HOUR = 60 * 60 * 1000;

const parisHour = new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', timeZone: 'Europe/Paris' });
const isNoonInParis = ({ date }) => parseInt(parisHour.format(date), 10) === 12;

// Le service accepte quatre décimales au plus
export const forecastUrl = ({ latitude, longitude }) =>
    `https://api.met.no/weatherapi/locationforecast/2.0/compact?lat=${latitude.toFixed(4)}&lon=${longitude.toFixed(4)}`;

// « mar. 29 déc. » (short) ou « mardi 29 décembre » (long)
export const formatDate = (date, size) =>
    date.toLocaleDateString('fr-FR', { weekday: size, day: 'numeric', month: size }).replace(' 1 ', ' 1er ');

const toReading = ({ instant, next_1_hours, next_6_hours }) => ({
    temperature: instant.details.air_temperature + 0, // le service écrit parfois -0.0
    humidity: Math.round(instant.details.relative_humidity),
    wind: Math.round(instant.details.wind_speed * 3.6), // de m/s en km/h
    pressure: Math.round(instant.details.air_pressure_at_sea_level),
    symbol: (next_6_hours || next_1_hours)?.summary.symbol_code,
});

// Une case par heure. Les relevés viennent toutes les heures, puis toutes les six heures :
// on prend la pluie annoncée jusqu'au relevé suivant, et on la répartit à parts égales.
// Aucune pluie n'est donc comptée deux fois.
const toHours = (timeseries) =>
    timeseries.slice(0, -1).flatMap(({ time, data }, index) => {
        const start = Date.parse(time);
        const duration = (Date.parse(timeseries[index + 1].time) - start) / HOUR;
        const period = data[`next_${duration}_hours`];

        return Array.from({ length: duration }, (_, hour) => {
            const date = new Date(start + hour * HOUR);
            return {
                date,
                day: date.toLocaleDateString('fr-FR'),
                reading: hour === 0 ? toReading(data) : null,
                rain: period ? period.details.precipitation_amount / duration : null,
                isSpread: duration > 1,
            };
        });
    });

// Le relevé le plus proche de midi, ou le premier si midi est déjà passé
const pickReading = (hours) => {
    const noon = hours.find(isNoonInParis);
    const distance = ({ date }) => (noon ? Math.abs(date - noon.date) : 0);
    return hours.filter(({ reading }) => reading).reduce((best, hour) => (distance(hour) < distance(best) ? hour : best));
};

// Les cinq prochains jours, avec les dates et les heures du visiteur
export const toDays = ({ properties }) => {
    const hours = toHours(properties.timeseries);
    const days = [...new Set(hours.map(({ day }) => day))].slice(0, 5);

    return days.map((day) => {
        const hoursOfDay = hours.filter((hour) => hour.day === day);
        const { date, reading } = pickReading(hoursOfDay);
        return { id: day, date, ...reading, hours: hoursOfDay };
    });
};
