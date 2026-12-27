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

type StorageKey = (typeof TOKEN_DICTIONARY)[keyof typeof TOKEN_DICTIONARY];

const isExist = async (path: string): Promise<boolean> => {
	try {
		await promises.stat(path);
		return true;
	} catch {
		return false;
	}
};

const readStorage = async (): Promise<Record<string, unknown>> => {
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

const saveKeyValue = async (key: StorageKey, value: string | string[]): Promise<void> => {
	const data = await readStorage();
	data[key] = value;

	await promises.writeFile(filePath, JSON.stringify(data), { mode: 0o600 });
	await promises.chmod(filePath, 0o600);
};

const getKeyValue = async (key: string): Promise<unknown> => {
	const data = await readStorage();
	return data[key];
};

const getCities = async (): Promise<string[]> => {
	const value = await getKeyValue(TOKEN_DICTIONARY.city);
	const rawCities: unknown[] = Array.isArray(value) ? value : [value];

	return rawCities
		.filter((city): city is string => typeof city === 'string')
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
