import { block, readInput } from './input.ts';
import { reasonToBlockCommand } from './policy.ts';

const reason = reasonToBlockCommand(readInput().tool_input?.command ?? '');
if (reason) block(reason);
