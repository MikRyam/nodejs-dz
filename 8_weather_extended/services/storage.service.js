import { homedir } from "os";
import { join } from "path";
import { promises } from "fs";

const filePath = join(homedir(), 'weather-data.json');

const TOKEN_DICTIONARY = {
	token: 'token',
	city: 'city',
	lang: 'lang'
};

const DEFAULT_LANGUAGE = 'en';
const SUPPORTED_LANGUAGES = ['en', 'ru'];

const isExist = async (path) => {
	try {
		await promises.stat(path);
		return true;
	} catch (e) {
		return false;
	}
}

const saveKeyValue = async (key, value) => {
	let data = {};
	if (await isExist(filePath)) {
		const file = await promises.readFile(filePath);
		data = JSON.parse(file);
	}
	data[key] = value;

	await promises.writeFile(filePath, JSON.stringify(data), { mode: 0o600 });
	await promises.chmod(filePath, 0o600);
};

const getKeyValue = async (key) => {
	if (await isExist(filePath)) {
		const file = await promises.readFile(filePath);
		const data = JSON.parse(file);
		return data[key];
	}
	return undefined;
};

const getCities = async () => {
	const value = await getKeyValue(TOKEN_DICTIONARY.city);
	const cities = Array.isArray(value) ? value : [value];

	return cities
		.filter((city) => typeof city === 'string')
		.map((city) => city.trim())
		.filter(Boolean);
};

const getLanguage = async () => {
	const language = await getKeyValue(TOKEN_DICTIONARY.lang);
	return SUPPORTED_LANGUAGES.includes(language) ? language : DEFAULT_LANGUAGE;
};

export {
	saveKeyValue,
	getKeyValue,
	getCities,
	getLanguage,
	TOKEN_DICTIONARY,
	SUPPORTED_LANGUAGES
};