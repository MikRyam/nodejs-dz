import axios from "axios";
import { getKeyValue, TOKEN_DICTIONARY } from "./storage.service.js";
import { getMessages } from "../helpers/messages.js";

const getIcon = (icon) => {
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

const getToken = async () => {
	return process.env.TOKEN || await getKeyValue(TOKEN_DICTIONARY.token);
};

const getWeather = async (city, lang = 'en', token) => {
	const messages = getMessages(lang);
	const apiToken = token || await getToken();
	if (!apiToken) {
		throw new Error(messages.errors.noToken);
	}
	if (!city) {
		throw new Error(messages.errors.noCity);
	}
	const { data } = await axios.get('https://api.openweathermap.org/data/2.5/weather', {
		params: {
			q: city,
			appid: apiToken,
			lang,
			units: 'metric'
		}
	});
	return data;
}

export { getWeather, getIcon, getToken };
