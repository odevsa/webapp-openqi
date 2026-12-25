export function normalDensity(x: number): number {
	return Math.exp((-x * x) / 2) / Math.sqrt(2 * Math.PI);
}

/** Cumulative distribution of the standard normal, by its Taylor series around zero. */
export function normalCumulative(x: number): number {
	// Beyond this point the result is 0 or 1 within the precision of a number.
	if (Math.abs(x) > 8) return x < 0 ? 0 : 1;
	let term = x;
	let sum = x;
	for (let k = 3; Math.abs(term) > 1e-17; k += 2) {
		term *= (x * x) / k;
		sum += term;
	}
	return 0.5 + sum * normalDensity(x);
}
