#!/usr/bin/env node
import axios from 'axios';
import { getArgs } from './helpers/args.js';
import {
	getMessages,
	isSupportedLanguage,
	type Language
} from './helpers/messages.js';
import { printHelp, printSuccess, printError, printWeather } from './services/log.service.js';
import {
	saveKeyValue,
	getCities,
	getLanguage,
	TOKEN_DICTIONARY,
	SUPPORTED_LANGUAGES
} from './services/storage.service.js';
import { getIcon, getWeather, getToken } from './services/api.service.js';

const availableLanguages = SUPPORTED_LANGUAGES.join(', ');

const getErrorMessage = (error: unknown): string => {
	return error instanceof Error ? error.message : String(error);
};

const getResponseStatus = (error: unknown): number | undefined => {
	return axios.isAxiosError(error) ? error.response?.status : undefined;
};

const normalizeLanguage = (language: unknown): Language | undefined => {
	if (typeof language !== 'string') {
		return undefined;
	}
	const normalizedLanguage = language.trim().toLowerCase();
	return isSupportedLanguage(normalizedLanguage) ? normalizedLanguage : undefined;
};

const saveToken = async (token: unknown, lang: Language = 'en'): Promise<void> => {
	const messages = getMessages(lang);
	const normalizedToken = typeof token === 'string' ? token.trim() : '';

	if (!normalizedToken) {
		printError(messages.errors.tokenMissing);
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.token, normalizedToken);
		printSuccess(messages.success.tokenSaved);
	} catch (error: unknown) {
		printError(getErrorMessage(error));
	}
};

const saveCities = async (cities: unknown, lang: Language = 'en'): Promise<void> => {
	const messages = getMessages(lang);
	const rawCities: unknown[] = Array.isArray(cities) ? cities : [cities];
	const normalizedCities = rawCities
		.filter((city): city is string => typeof city === 'string')
		.map((city) => city.trim())
		.filter(Boolean);

	if (!normalizedCities.length) {
		printError(messages.errors.cityMissing);
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.city, normalizedCities);
		printSuccess(messages.success.citiesSaved(normalizedCities.join(', ')));
	} catch (error: unknown) {
		printError(getErrorMessage(error));
	}
};

const saveLanguage = async (language: unknown, currentLang: Language = 'en'): Promise<void> => {
	const currentMessages = getMessages(currentLang);

	if (typeof language !== 'string' || !language.trim()) {
		printError(currentMessages.errors.languageMissing(availableLanguages));
		return;
	}

	const normalizedLanguage = normalizeLanguage(language);
	if (!normalizedLanguage) {
		printError(currentMessages.errors.languageUnsupported(language, availableLanguages));
		return;
	}

	const messages = getMessages(normalizedLanguage);
	try {
		await saveKeyValue(TOKEN_DICTIONARY.lang, normalizedLanguage);
		printSuccess(messages.success.languageSaved(normalizedLanguage));
	} catch (error: unknown) {
		printError(getErrorMessage(error));
	}
};

const getForecast = async (): Promise<void> => {
	let lang: Language = 'en';

	try {
		lang = await getLanguage();
		const messages = getMessages(lang);
		const cityFromEnv = process.env.CITY?.trim();
		const cities = cityFromEnv ? [cityFromEnv] : await getCities();

		if (!cities.length) {
			printError(messages.errors.noCity);
			return;
		}

		const token = await getToken();
		if (!token) {
			printError(messages.errors.noToken);
			return;
		}

		let hasPrintedWeather = false;

		for (const city of cities) {
			try {
				const weather = await getWeather(city, lang, token);
				if (hasPrintedWeather) {
					console.log();
				}
				printWeather(weather, getIcon(weather.weather[0]?.icon ?? ''), lang);
				hasPrintedWeather = true;
			} catch (error: unknown) {
				const status = getResponseStatus(error);
				if (status === 404) {
					printError(messages.errors.invalidCity(city));
				} else if (status === 401) {
					printError(messages.errors.invalidToken);
					break;
				} else {
					printError(messages.errors.cityRequestFailed(city, getErrorMessage(error)));
				}
			}
		}
	} catch (error: unknown) {
		printError(getErrorMessage(error));
	}
};

const initCLI = async (): Promise<void> => {
	const args = getArgs(process.argv);

	if (args.h) {
		const requestedLanguage = 'l' in args ? normalizeLanguage(args.l) : undefined;
		const lang = requestedLanguage || await getLanguage().catch((): Language => 'en');
		printHelp(lang);
		return;
	}

	const hasSettingsCommand = 's' in args || 'l' in args || 't' in args;
	if (!hasSettingsCommand) {
		await getForecast();
		return;
	}

	let currentLang: Language = 'en';
	try {
		currentLang = await getLanguage();
	} catch (error: unknown) {
		printError(getErrorMessage(error));
		return;
	}

	const requestedLanguage = 'l' in args ? normalizeLanguage(args.l) : undefined;
	const messageLang = requestedLanguage || currentLang;

	if ('s' in args) {
		await saveCities(args.s, messageLang);
	}
	if ('l' in args) {
		await saveLanguage(args.l, currentLang);
	}
	if ('t' in args) {
		await saveToken(args.t, messageLang);
	}
};

await initCLI();
