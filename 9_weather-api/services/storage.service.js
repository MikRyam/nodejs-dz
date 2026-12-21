import { mkdir, readFile, writeFile } from 'fs/promises';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

const dataDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'data');
const settingsPath = join(dataDir, 'settings.json');
const DEFAULT_LANGUAGE = 'en';
const SUPPORTED_LANGUAGES = ['en', 'ru'];

const readSettings = async () => {
	try {
		const content = await readFile(settingsPath, 'utf8');
		const data = JSON.parse(content);
		return data && typeof data === 'object' ? data : {};
	} catch (error) {
		if (error.code === 'ENOENT' || error instanceof SyntaxError) {
			return {};
		}
		throw error;
	}
};

const normalizeSettings = (settings) => {
	const city = typeof settings.city === 'string' ? settings.city.trim() : '';
	const lang = typeof settings.lang === 'string' ? settings.lang.trim().toLowerCase() : '';

	return {
		city: city || null,
		lang: SUPPORTED_LANGUAGES.includes(lang) ? lang : DEFAULT_LANGUAGE
	};
};

const getSettings = async () => {
	const settings = await readSettings();
	return normalizeSettings(settings);
};

const saveSettings = async (updates) => {
	const current = await readSettings();
	const next = { ...current };

	if (updates.city !== undefined) {
		next.city = updates.city.trim();
	}
	if (updates.lang !== undefined) {
		next.lang = updates.lang;
	}

	await mkdir(dataDir, { recursive: true });
	await writeFile(settingsPath, JSON.stringify(next, null, 2), 'utf8');

	return normalizeSettings(next);
};

export { getSettings, saveSettings, SUPPORTED_LANGUAGES };
