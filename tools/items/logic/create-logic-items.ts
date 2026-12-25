import { createSeededRandom } from '../../../src/lib/domain/random.ts';
import { itemsPerSlot } from '../../../src/lib/domain/test/blueprint.ts';
import { createLogicProblem, logicFamilies } from '../generators/logic.ts';
import { createFromFirstValidSeed } from '../random-tools.ts';
import { solveLogic } from '../solvers/logic.ts';
import type { SourceItem } from '../source-item.ts';
import { writePrompt, writeStatement } from './statement.ts';

/**
 * Every logic problem of the bank. The solver must find only the correct option, and it must need
 * the number of premises of the family.
 */
export function createLogicItems(): SourceItem[] {
	return logicFamilies.flatMap((family, familyIndex) =>
		Array.from({ length: itemsPerSlot }, (_, index) =>
			createFromFirstValidSeed(
				familyIndex * itemsPerSlot + index,
				(seed): SourceItem | undefined => {
					const problem = createLogicProblem(family, createSeededRandom(seed));
					const prompt = writePrompt(problem.premises);
					const options = problem.options.map(({ statement, error }) => ({
						content: { type: 'statement' as const },
						statement: writeStatement(statement),
						error
					}));
					const solution = solveLogic(
						prompt,
						options.map(({ statement }) => statement)
					);
					const valid =
						solution.options.join() === '0' && solution.premisesNeeded === family.premisesNeeded;
					if (!valid) return undefined;
					return {
						id: `logic-${family.level}-${family.id}-${index + 1}`,
						section: 'logic',
						level: family.level,
						family: family.id,
						rules: family.rules,
						seed,
						prompt: { content: { type: 'statement' }, statement: prompt },
						options
					};
				}
			)
		)
	);
}
