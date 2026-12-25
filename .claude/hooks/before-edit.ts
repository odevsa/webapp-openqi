import { block, projectPath, readInput } from './input.ts';
import { reasonToBlockEdit } from './policy.ts';

const path = projectPath(readInput());
const reason = path && reasonToBlockEdit(path);
if (reason) block(reason);
