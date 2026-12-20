#!/usr/bin/env node
import { getArgs } from "./helpers/args.js"
import { printHelp, printSuccess, printError, printWeather } from "./services/log.service.js";
import { saveKeyValue, getKeyValue, TOKEN_DICTIONARY } from "./services/storage.service.js";
import { getIcon, getWeather } from "./services/api.service.js";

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

const saveCity = async (city) => {
	if (!city.length) {
		printError('Не передан город');
		return;
	}
	try {		
		await saveKeyValue(TOKEN_DICTIONARY.city, city);
		printSuccess('Город сохранён ');
	} catch (error) {		
		printError(error.message);
	}
};

const getForecast = async () => {
	try {
		const city = process.env.CITY || await getKeyValue(TOKEN_DICTIONARY.city);
		const weather = await getWeather(city);
		printWeather(weather, getIcon(weather.weather[0].icon));
	} catch (error) {
		if (error?.response?.status == 404) {
			printError('Неверно указан город');
		} else if (error?.response?.status == 401) {
			printError('Неверно указан токен');
		} else {
			printError(error.message);
		}
	}
};



const initCLI = () => {
	const args = getArgs(process.argv);
	if (args.h) {
		return printHelp();
	}
	if ("s" in args) {
		return saveCity(args.s);
	}
	if ("t" in args) {
		return saveToken(args.t);
	}
	return getForecast();
};

initCLI();
