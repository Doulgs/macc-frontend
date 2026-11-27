import { type Rule } from '../types/workflows-screen.types';
import { kinds } from '../constants/workflows-screen.constants';

export function label(rule: Rule) {
  return (kinds[rule.type] as Record<string, string>)[rule.kind] ?? rule.kind;
}
