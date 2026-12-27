import axios from 'axios';
import { getKeyValue, TOKEN_DICTIONARY } from './storage.service.js';
import { getMessages, type Language } from '../helpers/messages.js';

export interface WeatherCondition {
	icon: string;
	description: string;
}

export interface WeatherResponse {
	name: string;
	weather: [WeatherCondition, ...WeatherCondition[]];
	main: {
		temp: number;
		feels_like: number;
		humidity: number;
	};
	wind: {
		speed: number;
	};
}

const isRecord = (value: unknown): value is Record<string, unknown> => {
	return value !== null && typeof value === 'object' && !Array.isArray(value);
};

const isFiniteNumber = (value: unknown): value is number => {
	return typeof value === 'number' && Number.isFinite(value);
};

const isWeatherCondition = (value: unknown): value is WeatherCondition => {
	return isRecord(value)
		&& typeof value.icon === 'string'
		&& typeof value.description === 'string';
};

const isWeatherResponse = (data: unknown): data is WeatherResponse => {
	if (!isRecord(data) || typeof data.name !== 'string') {
		return false;
	}

	if (!Array.isArray(data.weather) || data.weather.length === 0) {
		return false;
	}
	for (const condition of data.weather) {
		if (!isWeatherCondition(condition)) {
			return false;
		}
	}

	const main = data.main;
	if (
		!isRecord(main)
		|| !isFiniteNumber(main.temp)
		|| !isFiniteNumber(main.feels_like)
		|| !isFiniteNumber(main.humidity)
	) {
		return false;
	}

	const wind = data.wind;
	return isRecord(wind) && isFiniteNumber(wind.speed);
};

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

	const { data } = await axios.get<unknown>('https://api.openweathermap.org/data/2.5/weather', {
		params: {
			q: city,
			appid: apiToken,
			lang,
			units: 'metric'
		}
	});
	if (!isWeatherResponse(data)) {
		throw new Error(messages.errors.invalidWeatherResponse);
	}
	return data;
};

export { getWeather, getIcon, getToken, isWeatherResponse };
