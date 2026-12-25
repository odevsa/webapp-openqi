import { describe, expect, it } from 'vitest';
import parameterFile from '../../../../data/item-parameters.json' with { type: 'json' };
import { createSeededRandom, type RandomSource } from '../random.ts';
import { questionCount, slots, type Level } from '../test/blueprint.ts';
import { createAbilityEstimator } from './ability.ts';
import { probabilityCorrect } from './item-response.ts';
import { generalParametersOf, parseParameterFile } from './parameters.ts';
import { iqStandardDeviation, toScore } from './score.ts';

const { general } = parseParameterFile(parameterFile);
const items = slots.map((slot) => generalParametersOf(general, slot));
const estimate = createAbilityEstimator(items);

const mean = (values: readonly number[]) =>
	values.reduce((sum, value) => sum + value, 0) / values.length;

describe('reference vectors', () => {
	const correctUpTo = (level: number) => slots.map((slot) => slot.level <= level);

	it.each([
		['every answer correct', 5, 3.2081, 0.4145, 148.12],
		['every answer wrong', 0, -3.3217, 0.3803, 50.17],
		['level 1 correct', 1, -1.732, 0.3115, 74.02],
		['levels 1 and 2 correct', 2, -0.628, 0.2787, 90.58],
		['levels 1 to 3 correct', 3, 0.3823, 0.2772, 105.73],
		['levels 1 to 4 correct', 4, 1.4672, 0.2997, 122.01]
	] satisfies [string, Level | 0, number, number, number][])(
		'%s',
		(_name, level, theta, standardError, iq) => {
			const score = toScore(estimate(correctUpTo(level)));
			expect(Math.abs(score.theta - theta)).toBeLessThanOrEqual(0.01);
			expect(Math.abs(score.standardError - standardError)).toBeLessThanOrEqual(0.01);
			expect(Math.abs(score.iq - iq)).toBeLessThanOrEqual(0.1);
		}
	);

	it('rejects a different number of answers', () => {
		expect(() => estimate([true])).toThrow(RangeError);
	});
});

describe('simulation with 20 thousand people', () => {
	const people = 20_000;

	function standardNormal(random: RandomSource): number {
		return Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
	}

	it('recovers the ability within the limits of the specification', () => {
		const random = createSeededRandom(20261225);
		const results = Array.from({ length: people }, () => {
			const theta = standardNormal(random);
			const outcomes = items.map((item) => random() < probabilityCorrect(theta, item));
			return { theta, estimated: estimate(outcomes) };
		});

		const real = results.map(({ theta }) => theta);
		const estimated = results.map(({ estimated }) => estimated.theta);
		const covariance = (a: number[], b: number[]) => {
			const [meanA, meanB] = [mean(a), mean(b)];
			return mean(a.map((value, index) => (value - meanA) * (b[index]! - meanB)));
		};
		const squaredCorrelation =
			covariance(real, estimated) ** 2 /
			(covariance(real, real) * covariance(estimated, estimated));
		expect(squaredCorrelation).toBeGreaterThanOrEqual(0.88);

		const meanError =
			Math.sqrt(mean(results.map(({ estimated }) => estimated.standardError ** 2))) *
			iqStandardDeviation;
		expect(meanError).toBeLessThanOrEqual(5);

		const covered = results.filter(({ theta, estimated }) => {
			const { interval } = toScore(estimated);
			const iq = toScore({ theta, standardError: 0 }).iq;
			return iq >= interval.lower && iq <= interval.upper;
		});
		const coverage = covered.length / people;
		expect(coverage).toBeGreaterThanOrEqual(0.94);
		expect(coverage).toBeLessThanOrEqual(0.96);
	});

	it('gives an average IQ from 55 to 59 to random answers', () => {
		const random = createSeededRandom(7);
		const average = mean(
			Array.from(
				{ length: people },
				() => toScore(estimate(items.map(({ guessing }) => random() < guessing))).iq
			)
		);
		expect(items).toHaveLength(questionCount);
		expect(average).toBeGreaterThanOrEqual(55);
		expect(average).toBeLessThanOrEqual(59);
	});
});
