import chalk from 'chalk';
import dedent from 'dedent-js';
import { getMessages } from '../helpers/messages.js';

const printError = (error) => {
	process.exitCode = 1;
	console.error(`${chalk.bgRed(' ERROR ')} ${error}`);
};

const printSuccess = (message) => {
	console.log(`${chalk.bgGreen(' SUCCESS ')} ${message}`);
};

const printHelp = (lang = 'en') => {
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

const printWeather = (response, icon, lang = 'en') => {
	const labels = getMessages(lang).weather;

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
