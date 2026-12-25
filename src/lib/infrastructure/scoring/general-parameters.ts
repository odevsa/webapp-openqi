import { parseGeneralParameters } from '#lib/domain/scoring/parameters.ts';
// Only this name: the parameters of single items belong to the protected answer key.
import { general } from '../../../../data/item-parameters.json';

/** Public parameters, for the page that explains the calculation. */
export const generalParameters = parseGeneralParameters(general);
