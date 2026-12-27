export const SUPPORTED_LANGUAGES = ['en', 'ru'] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = 'en';

export const isSupportedLanguage = (value: unknown): value is Language => {
	return typeof value === 'string' && SUPPORTED_LANGUAGES.some((language) => language === value);
};

export interface Messages {
	help: {
		noParameters: string;
		cities: string;
		language: string;
		help: string;
		token: string;
	};
	success: {
		tokenSaved: string;
		citiesSaved: (cities: string) => string;
		languageSaved: (language: string) => string;
	};
	errors: {
		tokenMissing: string;
		cityMissing: string;
		languageMissing: (available: string) => string;
		languageUnsupported: (language: string, available: string) => string;
		noCity: string;
		noToken: string;
		invalidCity: (city: string) => string;
		invalidToken: string;
		invalidWeatherResponse: string;
		cityRequestFailed: (city: string, message: string) => string;
	};
	weather: {
		title: string;
		temperature: string;
		feelsLike: string;
		humidity: string;
		wind: string;
		windUnit: string;
	};
}

const MESSAGES: Record<Language, Messages> = {
	en: {
		help: {
			noParameters: 'No parameters - show weather for all saved cities',
			cities: '-s [CITY...] to set cities (example: -s Moscow London)',
			language: '-l [en|ru] to set the language (default: en)',
			help: '-h to show help',
			token: '-t [API_KEY] to save the token'
		},
		success: {
			tokenSaved: 'Token saved',
			citiesSaved: (cities) => `Cities saved: ${cities}`,
			languageSaved: (language) => `Language saved: ${language}`
		},
		errors: {
			tokenMissing: 'Token is not provided',
			cityMissing: 'City is not provided',
			languageMissing: (available) => `Language is not provided. Available: ${available}`,
			languageUnsupported: (language, available) => `Unsupported language: ${language}. Available: ${available}`,
			noCity: 'City is not set, set it with -s [CITY]',
			noToken: 'API key is not set, set it with -t [API_KEY]',
			invalidCity: (city) => `Invalid city: ${city}`,
			invalidToken: 'Invalid token',
			invalidWeatherResponse: 'Invalid weather API response',
			cityRequestFailed: (city, message) => `${city}: ${message}`
		},
		weather: {
			title: 'Weather in',
			temperature: 'Temperature',
			feelsLike: 'feels like',
			humidity: 'Humidity',
			wind: 'Wind speed',
			windUnit: 'm/s'
		}
	},
	ru: {
		help: {
			noParameters: 'Без параметров — показать погоду для всех сохранённых городов',
			cities: '-s [ГОРОД...] — сохранить города (пример: -s Москва Лондон)',
			language: '-l [en|ru] — выбрать язык вывода (по умолчанию: en)',
			help: '-h — показать справку',
			token: '-t [API_KEY] — сохранить токен'
		},
		success: {
			tokenSaved: 'Токен сохранён',
			citiesSaved: (cities) => `Города сохранены: ${cities}`,
			languageSaved: (language) => `Язык сохранён: ${language}`
		},
		errors: {
			tokenMissing: 'Не передан token',
			cityMissing: 'Не передан город',
			languageMissing: (available) => `Не передан язык. Доступны: ${available}`,
			languageUnsupported: (language, available) => `Неподдерживаемый язык: ${language}. Доступны: ${available}`,
			noCity: 'Не задан город, задайте его через команду -s [CITY]',
			noToken: 'Не задан ключ API, задайте его через команду -t [API_KEY]',
			invalidCity: (city) => `Неверно указан город: ${city}`,
			invalidToken: 'Неверно указан токен',
			invalidWeatherResponse: 'Некорректный ответ API погоды',
			cityRequestFailed: (city, message) => `${city}: ${message}`
		},
		weather: {
			title: 'Погода в городе',
			temperature: 'Температура',
			feelsLike: 'ощущается как',
			humidity: 'Влажность',
			wind: 'Скорость ветра',
			windUnit: 'м/с'
		}
	}
};

const getMessages = (lang: string = DEFAULT_LANGUAGE): Messages => {
	return isSupportedLanguage(lang) ? MESSAGES[lang] : MESSAGES[DEFAULT_LANGUAGE];
};

export { getMessages };
