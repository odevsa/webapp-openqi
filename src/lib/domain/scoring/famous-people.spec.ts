import { expect, it } from 'vitest';
import { closestPeople, type FamousPerson, type FamousScoreType } from './famous-people.ts';

const person = (name: string, iq: number, type: FamousScoreType): FamousPerson => ({
	name,
	iq,
	type,
	scale: 'Scale',
	source: { title: 'Book', url: 'https://example.com' }
});
const people = [
	person('Far', 90, 'reportedTest'),
	person('Estimate', 120, 'historicalEstimate'),
	person('Test', 120, 'reportedTest'),
	person('Near', 118, 'historicalEstimate'),
	person('Fourth', 125, 'reportedTest')
];
const namesNear = (iq: number) => closestPeople(people, iq).map(({ name }) => name);

it('gives at most three people, the closest first and tests before estimates', () => {
	expect(namesNear(120)).toEqual(['Test', 'Estimate', 'Near']);
	expect(namesNear(118)).toEqual(['Near', 'Test', 'Estimate']);
});

it('gives nobody when nobody is close', () => {
	expect(namesNear(95)).toEqual(['Far']);
	expect(namesNear(96)).toEqual([]);
});
