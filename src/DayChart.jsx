import React from 'react';
import { Line } from 'react-chartjs-2';
import { formatDate } from './forecast';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarController,
    BarElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarController,
    BarElement,
    PointElement,
    LineElement,
    Tooltip,
    Legend
);

const formatNumber = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format;
const ticksIn = (unit) => ({ maxTicksLimit: 5, callback: (value) => `${formatNumber(value)} ${unit}` });

const options = {
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
        legend: { labels: { boxWidth: 12 } },
        tooltip: { callbacks: { label: ({ dataset, parsed }) => `${dataset.label} : ${formatNumber(parsed.y)}` } },
    },
    // Chaque mesure a son échelle. Empilées, de bas en haut, elles restent toutes lisibles.
    scales: {
        x: { ticks: { maxRotation: 0, autoSkipPadding: 8 } },
        yRain: { stack: 'day', beginAtZero: true, suggestedMax: 1, ticks: ticksIn('mm') },
        yHumidity: { stack: 'day', offset: true, min: 0, max: 100, ticks: { ...ticksIn('%'), stepSize: 100, autoSkip: false } },
        yTemperature: { stack: 'day', stackWeight: 2, grace: 1, ticks: ticksIn('°C') },
    },
};

// Le service donne la pluie de chaque heure, puis celle de tranches de six heures
const rainNote = (hours) => {
    const first = hours.findIndex(({ isSpread }) => isSpread);
    if (first === -1) return 'Précipitations prévues pour chaque heure';
    const start = first > 0 ? ` à partir de ${hours[first].date.getHours()}\u00a0h` : '';
    return `Précipitations prévues par tranches de six heures${start}, réparties ici sur chaque heure`;
};

function DayChart({ date, hours }) {
    const line = {
        type: 'line',
        tension: 0.1,
        // Quand les relevés sont espacés de six heures, un trait les relie et un point les montre
        spanGaps: true,
        pointRadius: hours.map(({ isSpread }) => (isSpread || hours.length < 8 ? 3 : 0)),
    };

    const data = {
        labels: hours.map(({ date }) => `${date.getHours()} h`),
        datasets: [
            {
                ...line,
                label: 'Température (°C)',
                data: hours.map(({ reading }) => reading && reading.temperature),
                borderColor: '#e8436a',
                backgroundColor: '#e8436a',
                yAxisID: 'yTemperature',
            },
            {
                ...line,
                label: 'Humidité (%)',
                data: hours.map(({ reading }) => reading && reading.humidity),
                borderColor: '#2f7fd6',
                backgroundColor: '#2f7fd6',
                yAxisID: 'yHumidity',
            },
            {
                type: 'bar',
                label: 'Précipitations (mm)',
                data: hours.map(({ rain }) => rain),
                backgroundColor: '#12a594',
                yAxisID: 'yRain',
            },
        ],
    };

    return (
        <div className='flex flex-col flex-1 p-3 bg-white rounded-xl'>
            <h2 className='text-lg text-center first-letter:uppercase'>{formatDate(date, 'long')}</h2>
            <p className='mb-2 text-sm text-center text-gray-500'>{rainNote(hours)}</p>
            <div className='relative flex-1 min-h-[24rem] lg:min-h-[15rem]'>
                <div className='absolute inset-0'>
                    <Line data={data} options={options} aria-label='Température, humidité et précipitations de la journée' />
                </div>
            </div>
        </div>
    );
}

export default DayChart;
