import express from 'express';
import weatherRouter from './weather/weather.js';
import settingsRouter from './settings/settings.js';

const port = process.env.PORT || 3000;
const app = express();

app.use((req, res, next) => {
	console.log(`${req.method} ${req.url}`);
	console.log('Time:', new Date().toISOString());
	next();
});

app.use(express.json());

app.use('/weather', weatherRouter);
app.use('/settings', settingsRouter);

app.use((req, res) => {
	res.status(404).send({ success: false, message: 'Маршрут не найден' });
});

app.use((err, req, res, next) => {
	console.log('Error:', err.message);

	if (err.type === 'entity.parse.failed') {
		return res.status(400).send({ success: false, message: 'Некорректный JSON в теле запроса' });
	}

	const status = err.status || 500;
	const message = err.expose ? err.message : 'Что-то пошло не так!';
	res.status(status).send({ success: false, message });
});

app.listen(port, () => {
	console.log(`Server is running on http://localhost:${port}`);
});
