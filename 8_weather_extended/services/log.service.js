import chalk from 'chalk';
import dedent from 'dedent-js';

const printError = (error) => {
	process.exitCode = 1;
	console.error(`${chalk.bgRed(' ERROR ')} ${error}`);
};

const printSuccess = (message) => {
	console.log(`${chalk.bgGreen(' SUCCESS ')} ${message}`);
};

const printHelp = () => {
	console.log(
		dedent`${chalk.bgCyan(' HELP ')}
		No parameters - show weather for all saved cities
		-s [CITY...] to set cities (example: -s Moscow London)
		-l [en|ru] to set the language (default: en)
		-h to show help
		-t [API_KEY] to save the token
		`
	);
};

const WEATHER_LABELS = {
	en: {
		title: 'Weather in',
		temperature: 'Temperature',
		feelsLike: 'feels like',
		humidity: 'Humidity',
		wind: 'Wind speed',
		windUnit: 'm/s'
	},
	ru: {
		title: 'Погода в городе',
		temperature: 'Температура',
		feelsLike: 'ощущается как',
		humidity: 'Влажность',
		wind: 'Скорость ветра',
		windUnit: 'м/с'
	}
};

const printWeather = (response, icon, lang = 'en') => {
	const labels = WEATHER_LABELS[lang] || WEATHER_LABELS.en;

	console.log(
		dedent`${chalk.bgYellow(' WEATHER ')} ${labels.title} ${response.name}: 
		${icon}  ${response.weather[0].description}
		${labels.temperature}: ${response.main.temp}°C (${labels.feelsLike} ${response.main.feels_like}°C)
		${labels.humidity}: ${response.main.humidity}%
		${labels.wind}: ${response.wind.speed} ${labels.windUnit}
		`
	);
};

export { printError, printSuccess, printHelp, printWeather };
