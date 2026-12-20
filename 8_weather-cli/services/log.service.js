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
		No parameters - show weather
		-s [CITY] to set the city
		-h to show help
		-t [API_KEY] to save the token
		`
	);
};

const printWeather = (response, icon) => {
	console.log(
		dedent`${chalk.bgYellow(' WEATHER ')} Погода в городе ${response.name}: 
		${icon}  ${response.weather[0].description}
		Температура: ${response.main.temp}°C (ощущается как ${response.main.feels_like}°C)
		Влажность: ${response.main.humidity}%
		Скорость ветра: ${response.wind.speed} м/с
		`
	);
};

export { printError, printSuccess, printHelp, printWeather };
