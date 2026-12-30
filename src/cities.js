// Les communes viennent de la Géoplateforme de l'IGN.
// La réponse du service : https://cartes.gouv.fr/aide/fr/guides-utilisateur/utiliser-les-services-de-la-geoplateforme/geocodage/

const DEFAULT_CITY = { name: 'Sélestat', department: 'Bas-Rhin (67)', latitude: 48.263968, longitude: 7.451766 };

export const searchUrl = (text) =>
    `https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(text)}&type=municipality&limit=8`;

export const toCities = ({ features }) =>
    features.map(({ properties, geometry }) => {
        const [number, department] = properties.context.split(', ');
        const [longitude, latitude] = geometry.coordinates;
        return { id: properties.citycode, name: properties.name, department: `${department} (${number})`, latitude, longitude };
    });

// La commune de la dernière visite. Avant, seul son nom était gardé : sans coordonnées, on repart de Sélestat.
export const readCity = () => {
    try {
        const city = JSON.parse(localStorage.getItem('city'));
        return city.latitude && city.longitude ? city : DEFAULT_CITY;
    } catch (error) {
        return DEFAULT_CITY;
    }
};

export const saveCity = (city) => localStorage.setItem('city', JSON.stringify(city));
