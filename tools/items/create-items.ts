import { createMatrixItems } from './matrices/create-matrix-items.ts';
import type { SourceItem } from './source-item.ts';

/** Every original item, approved or not. Each section adds its own here. */
export const createItems = (): SourceItem[] => createMatrixItems().map(({ item }) => item);
