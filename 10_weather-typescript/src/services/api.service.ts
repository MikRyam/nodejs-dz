import axios from 'axios';
import { getKeyValue, TOKEN_DICTIONARY } from './storage.service.js';
import { getMessages, type Language } from '../helpers/messages.js';

export interface WeatherCondition {
	icon: string;
	description: string;
}

export interface WeatherResponse {
	name: string;
	weather: WeatherCondition[];
	main: {
		temp: number;
		feels_like: number;
		humidity: number;
	};
	wind: {
		speed: number;
	};
}

const getIcon = (icon: string): string => {
	switch (icon.slice(0, -1)) {
		case '01':
			return '☀️';
		case '02':
			return '🌤';
		case '03':
			return '☁️';
		case '04':
			return '☁️';
		case '09':
			return '🌧';
		case '10':
			return '🌦';
		case '11':
			return '⛈';
		case '13':
			return '❄️';
		case '50':
			return '🌫';
		default:
			return '';
	}
};

const getToken = async (): Promise<string | undefined> => {
	const envToken = process.env.TOKEN;
	if (envToken) {
		return envToken;
	}

	const storedToken = await getKeyValue(TOKEN_DICTIONARY.token);
	return typeof storedToken === 'string' && storedToken ? storedToken : undefined;
};

const getWeather = async (
	city: string,
	lang: Language = 'en',
	token?: string
): Promise<WeatherResponse> => {
	const messages = getMessages(lang);
	const apiToken = token || await getToken();
	if (!apiToken) {
		throw new Error(messages.errors.noToken);
	}
	if (!city) {
		throw new Error(messages.errors.noCity);
	}

	const { data } = await axios.get<WeatherResponse>('https://api.openweathermap.org/data/2.5/weather', {
		params: {
			q: city,
			appid: apiToken,
			lang,
			units: 'metric'
		}
	});
	return data;
};

export { getWeather, getIcon, getToken };
