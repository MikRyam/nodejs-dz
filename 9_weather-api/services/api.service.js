const API_URL = 'https://api.openweathermap.org/data/2.5/weather';
const SUPPORTED_LANGUAGES = ['en', 'ru'];
const REQUEST_TIMEOUT = 5000;

const createHttpError = (status, message) => Object.assign(new Error(message), { status, expose: true });

const getWeather = async (city, lang = 'en') => {
	const token = process.env.TOKEN?.trim();
	if (!token) {
		throw createHttpError(500, 'Не задан ключ API. Укажите его в переменной окружения TOKEN');
	}

	if (typeof city !== 'string' || !city.trim()) {
		throw createHttpError(400, 'Не передан город');
	}

	const normalizedLang = typeof lang === 'string' ? lang.trim().toLowerCase() : '';
	if (!SUPPORTED_LANGUAGES.includes(normalizedLang)) {
		throw createHttpError(400, `Неподдерживаемый язык: ${lang}. Доступны: ${SUPPORTED_LANGUAGES.join(', ')}`);
	}

	const url = new URL(API_URL);
	url.searchParams.set('q', city.trim());
	url.searchParams.set('appid', token);
	url.searchParams.set('lang', normalizedLang);
	url.searchParams.set('units', 'metric');

	let response;
	try {
		response = await fetch(url, { signal: AbortSignal.timeout(REQUEST_TIMEOUT) });
	} catch (error) {
		throw createHttpError(502, `Не удалось обратиться к сервису погоды: ${error.message}`);
	}

	let data = null;
	try {
		data = await response.json();
	} catch {
		data = null;
	}

	if (!response.ok) {
		if (response.status === 404) {
			throw createHttpError(404, `Неверно указан город: ${city.trim()}`);
		}
		if (response.status === 401) {
			throw createHttpError(401, 'Неверно указан токен');
		}
		const reason = data?.message || `HTTP ${response.status}`;
		throw createHttpError(502, `Ошибка сервиса погоды: ${reason}`);
	}

	const weather = data?.weather?.[0];

	return {
		city: data?.name || city.trim(),
		description: weather?.description || '',
		temperature: data?.main?.temp,
		feelsLike: data?.main?.feels_like,
		humidity: data?.main?.humidity,
		windSpeed: data?.wind?.speed,
		icon: weather?.icon || ''
	};
};

export { getWeather };
