import { probabilityCorrect, type ItemParameters } from './item-response.ts';

export interface Ability {
	theta: number;
	standardError: number;
}

const gridSize = 81;
const grid = Array.from({ length: gridSize }, (_, index) => (index - 40) / 10);
const logPrior = grid.map((theta) => (-theta * theta) / 2);

/**
 * Prepares the EAP estimation for a set of items. The returned function receives whether each
 * answer is correct, in the order of the items.
 */
export function createAbilityEstimator(items: readonly ItemParameters[]) {
	const logLikelihoods = items.map((item) => {
		const probabilities = grid.map((theta) => probabilityCorrect(theta, item));
		return {
			correct: probabilities.map((p) => Math.log(p)),
			incorrect: probabilities.map((p) => Math.log(1 - p))
		};
	});

	return (outcomes: readonly boolean[]): Ability => {
		if (outcomes.length !== items.length)
			throw new RangeError(`Expected ${items.length} outcomes, received ${outcomes.length}`);

		const logPosterior = [...logPrior];
		logLikelihoods.forEach(({ correct, incorrect }, item) => {
			const logLikelihood = outcomes[item] ? correct : incorrect;
			logLikelihood.forEach((value, point) => (logPosterior[point]! += value));
		});

		// Subtracting the maximum avoids underflow in the exponential.
		const maximum = Math.max(...logPosterior);
		const weights = logPosterior.map((value) => Math.exp(value - maximum));
		const total = weights.reduce((sum, weight) => sum + weight, 0);
		const expected = (value: (theta: number) => number) =>
			weights.reduce((sum, weight, point) => sum + weight * value(grid[point]!), 0) / total;

		const theta = expected((point) => point);
		return { theta, standardError: Math.sqrt(expected((point) => (point - theta) ** 2)) };
	};
}
