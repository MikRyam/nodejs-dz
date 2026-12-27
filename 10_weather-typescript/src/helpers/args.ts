type ArgValue = true | string | string[];

export interface CliArgs {
	h?: true;
	s?: string[];
	l?: string | true;
	t?: string | true;
	[flag: string]: ArgValue | undefined;
}

const getArgs = (args: readonly string[]): CliArgs => {
	const res: CliArgs = {};
	const rest = args.slice(2);

	for (let index = 0; index < rest.length; index++) {
		const element = rest[index];

		if (element === undefined || element.charAt(0) !== '-') {
			continue;
		}

		if (element === '--help' || element === '-h') {
			res.h = true;
			continue;
		}

		const flag = element.substring(1);

		if (flag === 's') {
			const cities = Array.isArray(res.s) ? res.s : (res.s = []);

			let nextIndex = index + 1;
			let nextCity = rest[nextIndex];
			while (nextCity !== undefined && nextCity.charAt(0) !== '-') {
				cities.push(nextCity);
				nextIndex++;
				nextCity = rest[nextIndex];
			}
			index = nextIndex - 1;
			continue;
		}

		const next = rest[index + 1];
		if (next !== undefined && next.charAt(0) !== '-') {
			res[flag] = next;
			index++;
		} else {
			res[flag] = true;
		}
	}

	return res;
};

export { getArgs };
