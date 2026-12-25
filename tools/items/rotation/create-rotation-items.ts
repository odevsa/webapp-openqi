import { createSeededRandom } from '../../../src/lib/domain/random.ts';
import { itemsPerSlot } from '../../../src/lib/domain/test/blueprint.ts';
import type { Figure } from '../../../src/lib/domain/test/question-bank.ts';
import { visualKey } from '../figures/visual-key.ts';
import { reachOf, solidFigure } from '../figures/solids.ts';
import { createRotation, rotationFamilies, type RotationItem } from '../generators/rotation.ts';
import { createFromFirstValidSeed } from '../random-tools.ts';
import { interpret, solveRotation } from '../solvers/rotation.ts';
import type { SourceItem } from '../source-item.ts';

/** Largest distance from the center of a drawing to its border, in edges of a cube. */
const largestReach = 3.1;
/** Of the six triangles of the visible side of a cube. */
const leastVisibleTriangles = 2;
const halfFigure = 47;

/** Draws the question and the options in the same scale, or nothing if one is too large. */
function draw({ object, options }: RotationItem) {
	const solids = [object, ...options.map((option) => option.object)];
	const reach = Math.max(...solids.map(reachOf));
	if (reach > largestReach) return undefined;
	const [prompt, ...figures] = solids.map((solid) => solidFigure(solid, halfFigure / reach));
	return { prompt: prompt!, figures };
}

/**
 * The drawing has a single simplest object, with every cube of it easy to see. With the number of
 * cubes that was drawn, that object is the true one, and no cube is hidden.
 */
function isClear(figure: Figure, cubes: number): boolean {
	const { simplest, fewestCubes, leastVisible } = interpret(figure);
	return simplest.size === 1 && fewestCubes === cubes && leastVisible >= leastVisibleTriangles;
}

/** Every rotation item of the bank. The solver must accept only the correct option. */
export function createRotationItems(): SourceItem[] {
	const objects = new Set<string>();
	const prompts = new Set<string>();
	return rotationFamilies.flatMap((family, familyIndex) =>
		Array.from({ length: itemsPerSlot }, (_, index) =>
			createFromFirstValidSeed(
				familyIndex * itemsPerSlot + index,
				(seed): SourceItem | undefined => {
					const rotation = createRotation(family, createSeededRandom(seed));
					const drawing = rotation && draw(rotation);
					if (
						!drawing ||
						![drawing.prompt, ...drawing.figures].every((figure) => isClear(figure, family.cubes))
					)
						return undefined;
					if (solveRotation(drawing.prompt, drawing.figures).join() !== '0') return undefined;
					// There are few objects of five cubes, so they repeat only between levels.
					const object = `${family.level} ${[...interpret(drawing.prompt).simplest].join()}`;
					const prompt = visualKey({ type: 'figure', figure: drawing.prompt });
					if (objects.has(object) || prompts.has(prompt)) return undefined;
					objects.add(object);
					prompts.add(prompt);
					return {
						id: `rotation-${family.level}-${family.id}-${index + 1}`,
						section: 'rotation',
						level: family.level,
						family: `${family.level}-${family.id}`,
						rules: [
							`${family.cubes} cubos`,
							...family.turns.map(([axis, count]) => `giro de ${count * 90}° no eixo ${axis}`),
							...(family.mirrored ? ['imagens espelhadas'] : []),
							...(family.mixedTurns ? ['cada alternativa em um giro'] : [])
						],
						seed,
						prompt: { content: { type: 'figure', figure: drawing.prompt } },
						options: rotation.options.map(({ error }, option) => ({
							content: { type: 'figure', figure: drawing.figures[option]! },
							error
						}))
					};
				}
			)
		)
	);
}
