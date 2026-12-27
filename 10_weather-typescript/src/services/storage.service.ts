import { homedir } from 'node:os';
import { join } from 'node:path';
import { promises } from 'node:fs';
import {
	DEFAULT_LANGUAGE,
	SUPPORTED_LANGUAGES,
	isSupportedLanguage,
	type Language
} from '../helpers/messages.js';

const filePath = join(homedir(), 'weather-data.json');

const TOKEN_DICTIONARY = {
	token: 'token',
	city: 'city',
	lang: 'lang'
} as const;

export interface StoredSettings {
	token?: string;
	city?: string | string[];
	lang?: string;
}

type StorageKey = keyof StoredSettings;

const isExist = async (path: string): Promise<boolean> => {
	try {
		await promises.stat(path);
		return true;
	} catch {
		return false;
	}
};

const readRawStorage = async (): Promise<Record<string, unknown>> => {
	if (!(await isExist(filePath))) {
		return {};
	}

	const file = await promises.readFile(filePath, 'utf8');
	const data: unknown = JSON.parse(file);

	if (data === null || typeof data !== 'object' || Array.isArray(data)) {
		return {};
	}

	return data as Record<string, unknown>;
};

const normalizeCityValue = (value: unknown): string | string[] | undefined => {
	if (typeof value === 'string') {
		return value;
	}
	if (Array.isArray(value)) {
		return value.filter((city): city is string => typeof city === 'string');
	}
	return undefined;
};

const parseStoredSettings = (raw: Record<string, unknown>): StoredSettings => {
	const settings: StoredSettings = {};

	if (typeof raw.token === 'string') {
		settings.token = raw.token;
	}

	const city = normalizeCityValue(raw.city);
	if (city !== undefined) {
		settings.city = city;
	}

	if (typeof raw.lang === 'string') {
		settings.lang = raw.lang;
	}

	return settings;
};

const saveKeyValue = async <K extends StorageKey>(
	key: K,
	value: NonNullable<StoredSettings[K]>
): Promise<void> => {
	const data = await readRawStorage();
	data[key] = value;

	await promises.writeFile(filePath, JSON.stringify(data), { mode: 0o600 });
	await promises.chmod(filePath, 0o600);
};

const getKeyValue = async <K extends StorageKey>(key: K): Promise<StoredSettings[K]> => {
	const raw = await readRawStorage();
	const settings = parseStoredSettings(raw);
	return settings[key];
};

const getCities = async (): Promise<string[]> => {
	const value = await getKeyValue(TOKEN_DICTIONARY.city);
	const cities = value === undefined ? [] : Array.isArray(value) ? value : [value];

	return cities
		.map((city) => city.trim())
		.filter(Boolean);
};

const getLanguage = async (): Promise<Language> => {
	const language = await getKeyValue(TOKEN_DICTIONARY.lang);
	return isSupportedLanguage(language) ? language : DEFAULT_LANGUAGE;
};

export {
	saveKeyValue,
	getKeyValue,
	getCities,
	getLanguage,
	TOKEN_DICTIONARY,
	SUPPORTED_LANGUAGES
};
export type { Language, StorageKey };
