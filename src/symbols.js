// Les symboles du service de prévisions, en français.
// La liste d'origine : https://github.com/metno/weathericons/tree/main/weather
export const SYMBOLS = {
    clearsky: 'Ciel dégagé',
    fair: 'Peu nuageux',
    partlycloudy: 'Partiellement nuageux',
    cloudy: 'Couvert',
    fog: 'Brouillard',

    lightrain: 'Pluie faible',
    rain: 'Pluie',
    heavyrain: 'Forte pluie',
    lightrainandthunder: 'Pluie faible et orage',
    rainandthunder: 'Pluie et orage',
    heavyrainandthunder: 'Forte pluie et orage',
    lightrainshowers: 'Averses faibles',
    rainshowers: 'Averses',
    heavyrainshowers: 'Fortes averses',
    lightrainshowersandthunder: 'Averses faibles et orage',
    rainshowersandthunder: 'Averses et orage',
    heavyrainshowersandthunder: 'Fortes averses et orage',

    lightsleet: 'Pluie et neige mêlées, faibles',
    sleet: 'Pluie et neige mêlées',
    heavysleet: 'Pluie et neige mêlées, fortes',
    lightsleetandthunder: 'Pluie et neige mêlées, faibles, et orage',
    sleetandthunder: 'Pluie et neige mêlées, et orage',
    heavysleetandthunder: 'Pluie et neige mêlées, fortes, et orage',
    lightsleetshowers: 'Averses faibles de pluie et de neige',
    sleetshowers: 'Averses de pluie et de neige',
    heavysleetshowers: 'Fortes averses de pluie et de neige',
    // Ces deux « ss » sont dans les noms du service
    lightssleetshowersandthunder: 'Averses faibles de pluie et de neige, et orage',
    sleetshowersandthunder: 'Averses de pluie et de neige, et orage',
    heavysleetshowersandthunder: 'Fortes averses de pluie et de neige, et orage',

    lightsnow: 'Neige faible',
    snow: 'Neige',
    heavysnow: 'Forte neige',
    lightsnowandthunder: 'Neige faible et orage',
    snowandthunder: 'Neige et orage',
    heavysnowandthunder: 'Forte neige et orage',
    lightsnowshowers: 'Averses de neige faibles',
    snowshowers: 'Averses de neige',
    heavysnowshowers: 'Fortes averses de neige',
    lightssnowshowersandthunder: 'Averses de neige faibles et orage',
    snowshowersandthunder: 'Averses de neige et orage',
    heavysnowshowersandthunder: 'Fortes averses de neige et orage',
};

// « partlycloudy_day » et « partlycloudy_night » portent le même texte
export const symbolLabel = (code = '') => SYMBOLS[code.split('_')[0]] || 'Temps prévu';
