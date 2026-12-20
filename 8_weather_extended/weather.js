#!/usr/bin/env node
import { getArgs } from "./helpers/args.js"
import { printHelp, printSuccess, printError, printWeather } from "./services/log.service.js";
import {
	saveKeyValue,
	getCities,
	getLanguage,
	TOKEN_DICTIONARY,
	SUPPORTED_LANGUAGES
} from "./services/storage.service.js";
import { getIcon, getWeather, getToken } from "./services/api.service.js";

const saveToken = async (token) => {
	if (!token.length) {
		printError('Не передан token');
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.token, token);
		printSuccess('Токен сохранён ');
	} catch (error) {
		printError(error.message);
	}

};

const saveCities = async (cities) => {
	const normalizedCities = (Array.isArray(cities) ? cities : [cities])
		.filter((city) => typeof city === 'string')
		.map((city) => city.trim())
		.filter(Boolean);

	if (!normalizedCities.length) {
		printError('Не передан город');
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.city, normalizedCities);
		printSuccess(`Города сохранены: ${normalizedCities.join(', ')}`);
	} catch (error) {
		printError(error.message);
	}
};

const saveLanguage = async (language) => {
	if (typeof language !== 'string') {
		printError(`Не передан язык. Доступны: ${SUPPORTED_LANGUAGES.join(', ')}`);
		return;
	}

	const normalizedLanguage = language.trim().toLowerCase();
	if (!SUPPORTED_LANGUAGES.includes(normalizedLanguage)) {
		printError(`Неподдерживаемый язык: ${language}. Доступны: ${SUPPORTED_LANGUAGES.join(', ')}`);
		return;
	}

	try {
		await saveKeyValue(TOKEN_DICTIONARY.lang, normalizedLanguage);
		printSuccess(`Язык сохранён: ${normalizedLanguage}`);
	} catch (error) {
		printError(error.message);
	}
};

const getForecast = async () => {
	try {
		const lang = await getLanguage();
		const cityFromEnv = process.env.CITY?.trim();
		const cities = cityFromEnv ? [cityFromEnv] : await getCities();

		if (!cities.length) {
			printError('Не задан город, задайте его через команду -s [CITY]');
			return;
		}

		const token = await getToken();
		if (!token) {
			printError('Не задан ключ API, задайте его через команду -t [API_KEY]');
			return;
		}

		let hasPrintedWeather = false;

		for (const city of cities) {
			try {
				const weather = await getWeather(city, lang, token);
				if (hasPrintedWeather) {
					console.log();
				}
				printWeather(weather, getIcon(weather.weather[0].icon), lang);
				hasPrintedWeather = true;
			} catch (error) {
				if (error?.response?.status == 404) {
					printError(`Неверно указан город: ${city}`);
				} else if (error?.response?.status == 401) {
					printError('Неверно указан токен');
					break;
				} else {
					printError(`${city}: ${error.message}`);
				}
			}
		}
	} catch (error) {
		printError(error.message);
	}
};



const initCLI = () => {
	const args = getArgs(process.argv);
	if (args.h) {
		return printHelp();
	}
	if ("s" in args) {
		return saveCities(args.s);
	}
	if ("l" in args) {
		return saveLanguage(args.l);
	}
	if ("t" in args) {
		return saveToken(args.t);
	}
	return getForecast();
};

initCLI();
