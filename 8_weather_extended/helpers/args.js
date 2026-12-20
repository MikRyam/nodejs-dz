const getArgs = (args) => {
	const res = {};
	const rest = args.slice(2);

	for (let index = 0; index < rest.length; index++) {
		const element = rest[index];

		if (element.charAt(0) !== '-') {
			continue;
		}

		if (element === '--help' || element === '-h') {
			res.h = true;
			continue;
		}

		const flag = element.substring(1);

		if (flag === 's') {
			if (!Array.isArray(res.s)) {
				res.s = [];
			}

			let nextIndex = index + 1;
			while (nextIndex < rest.length && rest[nextIndex].charAt(0) !== '-') {
				res.s.push(rest[nextIndex]);
				nextIndex++;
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