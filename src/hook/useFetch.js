import { useEffect, useState } from 'react';

const TIMEOUT = 15000;

// Demande une adresse et met la réponse en forme avec convert.
// Quand l'adresse change, la demande précédente est annulée : une réponse en retard ne remplace jamais la bonne.
export default function useFetch(url, convert, delay = 0) {
    const [state, setState] = useState({});
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        if (!url) {
            setState({});
            return;
        }

        const controller = new AbortController();
        let isCurrent = true;

        const start = setTimeout(async () => {
            try {
                const response = await fetch(url, { signal: controller.signal });
                if (!response.ok) throw new Error(`Réponse ${response.status}`);
                const data = convert(await response.json());
                if (isCurrent) setState({ url, data });
            } catch (error) {
                if (isCurrent) setState({ url, error });
            }
        }, delay);
        const giveUp = setTimeout(() => controller.abort(), delay + TIMEOUT);

        return () => {
            isCurrent = false;
            clearTimeout(start);
            clearTimeout(giveUp);
            controller.abort();
        };
    }, [url, convert, delay, attempt]);

    const retry = () => {
        setState({});
        setAttempt(attempt + 1);
    };

    return { ...state, isLoading: state.url !== url, retry };
}
