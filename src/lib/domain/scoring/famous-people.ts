export const famousScoreTypes = ['reportedTest', 'selfReported', 'historicalEstimate'] as const;
export type FamousScoreType = (typeof famousScoreTypes)[number];

/** Published score of a well-known person. */
export interface FamousPerson {
	name: string;
	iq: number;
	type: FamousScoreType;
	/** Test or scale of the number, in words. */
	scale: string;
	source: { title: string; url: string };
}

const largestDistance = 5;
const largestCount = 3;

/** People with the closest scores. With the same distance, a test comes before an estimate. */
export function closestPeople(people: readonly FamousPerson[], iq: number): FamousPerson[] {
	const distance = (person: FamousPerson) => Math.abs(person.iq - iq);
	const reliability = ({ type }: FamousPerson) => famousScoreTypes.indexOf(type);
	return people
		.filter((person) => distance(person) <= largestDistance)
		.sort((a, b) => distance(a) - distance(b) || reliability(a) - reliability(b))
		.slice(0, largestCount);
}
