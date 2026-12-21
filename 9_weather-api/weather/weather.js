import express from 'express';
import { getWeather } from '../services/api.service.js';
import { getSettings } from '../services/storage.service.js';

const weatherRouter = express.Router();

weatherRouter.get('/', async (req, res) => {
	const { city: queryCity, lang: queryLang } = req.query;

	let cityFromQuery;
	if (queryCity !== undefined) {
		if (typeof queryCity !== 'string' || !queryCity.trim()) {
			return res.status(400).send({ success: false, message: 'Не передан город' });
		}
		cityFromQuery = queryCity.trim();
	}

	const settings = await getSettings();
	const city = cityFromQuery ?? settings.city;
	if (!city) {
		return res.status(400).send({
			success: false,
			message: 'Не задан город. Передайте ?city=... или сохраните его через PUT /settings'
		});
	}

	const lang = queryLang ?? settings.lang;
	const weather = await getWeather(city, lang);
	res.send({ success: true, data: weather });
});

export default weatherRouter;
