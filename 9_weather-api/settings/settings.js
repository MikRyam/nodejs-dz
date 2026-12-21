import express from 'express';
import { getSettings, saveSettings, SUPPORTED_LANGUAGES } from '../services/storage.service.js';

const settingsRouter = express.Router();

settingsRouter.get('/', async (req, res) => {
	const settings = await getSettings();
	res.send({ success: true, data: settings });
});

settingsRouter.put('/', async (req, res) => {
	const body = req.body ?? {};
	const hasCity = body.city !== undefined;
	const hasLang = body.lang !== undefined;

	if (!hasCity && !hasLang) {
		return res.status(400).send({
			success: false,
			message: 'Не переданы настройки. Укажите city и/или lang'
		});
	}

	const updates = {};

	if (hasCity) {
		if (typeof body.city !== 'string' || !body.city.trim()) {
			return res.status(400).send({ success: false, message: 'Не передан город' });
		}
		updates.city = body.city.trim();
	}

	if (hasLang) {
		if (typeof body.lang !== 'string' || !body.lang.trim()) {
			return res.status(400).send({ success: false, message: 'Не передан язык' });
		}
		const lang = body.lang.trim().toLowerCase();
		if (!SUPPORTED_LANGUAGES.includes(lang)) {
			return res.status(400).send({
				success: false,
				message: `Неподдерживаемый язык: ${body.lang}. Доступны: ${SUPPORTED_LANGUAGES.join(', ')}`
			});
		}
		updates.lang = lang;
	}

	const settings = await saveSettings(updates);
	res.send({ success: true, data: settings });
});

export default settingsRouter;
