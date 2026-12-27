import chalk from 'chalk';
import dedent from 'dedent-js';
import { getMessages, type Language } from '../helpers/messages.js';
import type { WeatherResponse } from './api.service.js';

const printError = (error: string): void => {
	process.exitCode = 1;
	console.error(`${chalk.bgRed(' ERROR ')} ${error}`);
};

const printSuccess = (message: string): void => {
	console.log(`${chalk.bgGreen(' SUCCESS ')} ${message}`);
};

const printHelp = (lang: Language = 'en'): void => {
	const help = getMessages(lang).help;

	console.log(
		dedent`${chalk.bgCyan(' HELP ')}
		${help.noParameters}
		${help.cities}
		${help.language}
		${help.help}
		${help.token}
		`
	);
};

const printWeather = (response: WeatherResponse, icon: string, lang: Language = 'en'): void => {
	const labels = getMessages(lang).weather;
	const description = response.weather[0]?.description ?? '';

	console.log(
		dedent`${chalk.bgYellow(' WEATHER ')} ${labels.title} ${response.name}: 
		${icon}  ${description}
		${labels.temperature}: ${response.main.temp}°C (${labels.feelsLike} ${response.main.feels_like}°C)
		${labels.humidity}: ${response.main.humidity}%
		${labels.wind}: ${response.wind.speed} ${labels.windUnit}
		`
	);
};

export { printError, printSuccess, printHelp, printWeather };
