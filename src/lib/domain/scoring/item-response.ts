export interface ItemParameters {
	discrimination: number;
	difficulty: number;
	/** Chance of a correct answer by guessing. */
	guessing: number;
}

/** Three-parameter logistic model, without the 1.7 constant (ADR 0004). */
export function probabilityCorrect(theta: number, item: ItemParameters): number {
	const { discrimination, difficulty, guessing } = item;
	return guessing + (1 - guessing) / (1 + Math.exp(-discrimination * (theta - difficulty)));
}
