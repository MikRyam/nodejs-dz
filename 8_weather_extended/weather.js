#!/usr/bin/env node
import { getArgs } from "./helpers/args.js"
import { getMessages } from "./helpers/messages.js";
import { printHelp, printSuccess, printError, printWeather } from "./services/log.service.js";
import {
	saveKeyValue,
	getCities,
	getLanguage,
	TOKEN_DICTIONARY,
	SUPPORTED_LANGUAGES
} from "./services/storage.service.js";
import { getIcon, getWeather, getToken } from "./services/api.service.js";

const availableLanguages = SUPPORTED_LANGUAGES.join(', ');

const normalizeLanguage = (language) => {
	if (typeof language !== 'string') {
		return undefined;
	}
	const normalizedLanguage = language.trim().toLowerCase();
	return SUPPORTED_LANGUAGES.includes(normalizedLanguage) ? normalizedLanguage : undefined;
};

const saveToken = async (token, lang = 'en') => {
	const messages = getMessages(lang);
	const normalizedToken = typeof token === 'string' ? token.trim() : '';

	if (!normalizedToken) {
		printError(messages.errors.tokenMissing);
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.token, normalizedToken);
		printSuccess(messages.success.tokenSaved);
	} catch (error) {
		printError(error.message);
	}

};

const saveCities = async (cities, lang = 'en') => {
	const messages = getMessages(lang);
	const normalizedCities = (Array.isArray(cities) ? cities : [cities])
		.filter((city) => typeof city === 'string')
		.map((city) => city.trim())
		.filter(Boolean);

	if (!normalizedCities.length) {
		printError(messages.errors.cityMissing);
		return;
	}
	try {
		await saveKeyValue(TOKEN_DICTIONARY.city, normalizedCities);
		printSuccess(messages.success.citiesSaved(normalizedCities.join(', ')));
	} catch (error) {
		printError(error.message);
	}
};

const saveLanguage = async (language, currentLang = 'en') => {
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
	} catch (error) {
		printError(error.message);
	}
};

const getForecast = async () => {
	let lang = 'en';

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
				printWeather(weather, getIcon(weather.weather[0].icon), lang);
				hasPrintedWeather = true;
			} catch (error) {
				if (error?.response?.status == 404) {
					printError(messages.errors.invalidCity(city));
				} else if (error?.response?.status == 401) {
					printError(messages.errors.invalidToken);
					break;
				} else {
					printError(messages.errors.cityRequestFailed(city, error.message));
				}
			}
		}
	} catch (error) {
		printError(error.message);
	}
};



const initCLI = async () => {
	const args = getArgs(process.argv);

	if (args.h) {
		const requestedLanguage = "l" in args ? normalizeLanguage(args.l) : undefined;
		const lang = requestedLanguage || await getLanguage().catch(() => 'en');
		return printHelp(lang);
	}

	const hasSettingsCommand = "s" in args || "l" in args || "t" in args;
	if (!hasSettingsCommand) {
		return getForecast();
	}

	let currentLang = 'en';
	try {
		currentLang = await getLanguage();
	} catch (error) {
		printError(error.message);
		return;
	}

	const requestedLanguage = "l" in args ? normalizeLanguage(args.l) : undefined;
	const messageLang = requestedLanguage || currentLang;

	if ("s" in args) {
		await saveCities(args.s, messageLang);
	}
	if ("l" in args) {
		await saveLanguage(args.l, currentLang);
	}
	if ("t" in args) {
		await saveToken(args.t, messageLang);
	}
};

initCLI();
