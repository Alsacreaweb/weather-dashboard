import React, { useRef, useState } from 'react';
import { MagnifyingGlassIcon } from '@heroicons/react/24/solid';
import useFetch from './hook/useFetch';
import useOutsideClick from './hook/useOutsideClick';
import { readCity, saveCity, searchUrl, toCities } from './cities';
import { forecastUrl, formatDate, toDays } from './forecast';
import { symbolLabel } from './symbols';
import DayChart from './DayChart';
import SkeletonLoader from './SkeletonLoader';

function Dashboard() {
    const [city, setCity] = useState(readCity);
    const [query, setQuery] = useState('');
    const [isListOpen, setIsListOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState(null);
    const searchRef = useRef(null);
    const inputRef = useRef(null);

    const text = query.trim();
    const search = useFetch(text.length > 2 ? searchUrl(text) : null, toCities, 300);
    const forecast = useFetch(forecastUrl(city), toDays);

    useOutsideClick(searchRef, () => setIsListOpen(false));

    const handleCitySelect = (selectedCity) => {
        setCity(selectedCity);
        setQuery('');
        setIsListOpen(false);
        inputRef.current.blur(); // referme le clavier du téléphone
        saveCity(selectedCity);
    };

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!search.isLoading && search.data?.length > 0) handleCitySelect(search.data[0]);
    };

    const days = forecast.isLoading ? null : forecast.data;
    // Le soir, il ne reste presque rien de la journée : on ouvre le lendemain
    const day = days && (days.find(({ id }) => id === selectedDay) || days.find(({ hours }) => hours.length > 5) || days[0]);

    return (
        <div className='flex flex-col gap-3 min-h-screen p-3 bg-slate-100'>
            <div className='flex flex-col lg:flex-row justify-between items-center gap-3 p-2 bg-white rounded-lg'>
                <h1 className='text-xl text-center lg:text-left'>
                    {city.name} <span className='text-base text-gray-500'>{city.department}</span>
                </h1>
                <form ref={searchRef} onSubmit={handleSubmit} role='search' className='relative w-full lg:w-3/4'>
                    <MagnifyingGlassIcon className='absolute top-3 left-3 h-5 w-5 text-gray-400 pointer-events-none' />
                    <input
                        ref={inputRef}
                        type='text'
                        className='w-full py-2 pl-10 border border-gray-400 rounded-sm'
                        placeholder='Commune ou code postal'
                        aria-label='Chercher une commune'
                        autoComplete='off'
                        enterKeyHint='search'
                        value={query}
                        onFocus={() => setIsListOpen(true)}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setIsListOpen(true);
                        }}
                    />
                    {isListOpen && (search.data || search.error) && (
                        <ul className='absolute z-10 w-full max-h-80 mt-1 overflow-auto bg-white border border-gray-300 rounded-lg shadow-lg'>
                            {search.error && <li className='p-3'>La recherche ne répond pas. Réessayez dans un instant.</li>}
                            {search.data?.length === 0 && <li className='p-3'>Aucune commune trouvée.</li>}
                            {search.data?.map((suggestion) => (
                                <li key={suggestion.id}>
                                    <button
                                        type='button'
                                        className='w-full p-3 text-left hover:bg-gray-200'
                                        onClick={() => handleCitySelect(suggestion)}
                                    >
                                        {suggestion.name} <span className='text-gray-500'>{suggestion.department}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}
                </form>
            </div>

            {forecast.isLoading && <SkeletonLoader />}

            {!forecast.isLoading && !day && (
                <div role='alert' className='flex flex-col flex-1 items-center justify-center gap-4 p-6 text-center bg-white rounded-xl'>
                    <p>Les prévisions ne sont pas disponibles pour le moment. Vérifiez votre connexion, puis réessayez.</p>
                    <button type='button' className='px-4 py-2 border border-gray-400 rounded-lg hover:bg-gray-200' onClick={forecast.retry}>
                        Réessayer
                    </button>
                </div>
            )}

            {day && (
                <>
                    <div className='flex gap-2 lg:gap-3 overflow-x-auto'>
                        {days.map(({ id, date, temperature, humidity, wind, pressure, symbol }) => (
                            <button
                                key={id}
                                type='button'
                                aria-pressed={id === day.id}
                                className={`flex flex-1 flex-col xl:flex-row justify-around items-center min-w-[9.5rem] p-2 bg-white rounded-lg text-sm xl:text-base text-left ${id === day.id ? 'ring-2 ring-inset ring-slate-400' : ''}`}
                                onClick={() => setSelectedDay(id)}
                            >
                                <img
                                    src={`${process.env.PUBLIC_URL}/icons/${symbol}.svg`}
                                    alt={symbolLabel(symbol)}
                                    className='h-16 w-16 xl:h-20 xl:w-20 min-w-0'
                                />
                                <span className='shrink-0'>
                                    <span className='block font-semibold'>{formatDate(date, 'short')}</span>
                                    <span className='block'>
                                        <span className='text-lg'>{temperature.toLocaleString('fr-FR')}&nbsp;°C</span> à {date.getHours()}&nbsp;h
                                    </span>
                                    <span className='block'>Humidité&nbsp;: {humidity}&nbsp;%</span>
                                    <span className='block'>Vent&nbsp;: {wind}&nbsp;km/h</span>
                                    <span className='block'>Pression&nbsp;: {pressure.toLocaleString('fr-FR')}&nbsp;hPa</span>
                                </span>
                            </button>
                        ))}
                    </div>
                    <DayChart date={day.date} hours={day.hours} />
                </>
            )}

            <p className='text-xs text-center text-gray-600'>
                Prévisions&nbsp;: <a className='underline' href='https://api.met.no/'>MET Norway</a>{' '}
                (<a className='underline' href='https://creativecommons.org/licenses/by/4.0/deed.fr'>CC&nbsp;BY&nbsp;4.0</a>){' · '}
                Communes&nbsp;: <a className='underline' href='https://www.ign.fr/geoplateforme'>Géoplateforme, IGN</a>{' · '}
                Icônes&nbsp;: <a className='underline' href='https://github.com/metno/weathericons'>Yr</a>{' '}
                (<a className='underline' href={`${process.env.PUBLIC_URL}/icons/LICENSE.txt`}>MIT</a>)
            </p>
        </div>
    );
}

export default Dashboard;
