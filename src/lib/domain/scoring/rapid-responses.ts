const rapidResponseLimit = 3_000;
const rapidResponsesForWarning = 12;

/** Many very fast answers suggest guessing, so the result may not represent the person. */
export function suggestsGuessing(responseTimesInMilliseconds: readonly number[]): boolean {
	const rapid = responseTimesInMilliseconds.filter((time) => time < rapidResponseLimit);
	return rapid.length >= rapidResponsesForWarning;
}
