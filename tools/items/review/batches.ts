import { readFileSync } from 'node:fs';
import { parseReviews, reviewsPath } from '../item-reviews.ts';

/** Images and answers of the review in progress. It is not versioned. */
export const batchesDirectory = '.review';
export const answersFile = 'answers.json';
export const batchSize = 20;

export const readReviews = () => parseReviews(JSON.parse(readFileSync(reviewsPath, 'utf8')));
