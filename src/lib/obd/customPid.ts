import { payloadsAfterHeader } from './elmPayloads';
import type { CustomPidDefinition } from '@/types/scan';

const TOKEN = /\s*(\d+(?:\.\d+)?|[A-D]|[()+\-*/])\s*/g;

/** Evaluates a small arithmetic expression over response bytes A, B, C, and D. */
export function evaluatePidFormula(formula: string, bytes: number[]): number {
  const tokens: Array<number | string> = [];
  TOKEN.lastIndex = 0;
  let cursor = 0;
  let match: RegExpExecArray | null;
  while ((match = TOKEN.exec(formula)) !== null) {
    if (match.index !== cursor) throw new Error('Formula contains unsupported characters. Use A-D, numbers, parentheses, and + - * /.');
    tokens.push(/[A-D]/.test(match[1]) ? bytes[match[1].charCodeAt(0) - 65] ?? 0 : /\d/.test(match[1]) ? Number(match[1]) : match[1]);
    cursor = TOKEN.lastIndex;
  }
  if (tokens.length === 0 || formula.slice(cursor).trim() !== '') throw new Error('Formula contains unsupported characters. Use A-D, numbers, parentheses, and + - * /.');
  let index = 0;
  const primary = (): number => {
    const token = tokens[index++];
    if (token === '(') { const value = expression(); if (tokens[index++] !== ')') throw new Error('Formula has unbalanced parentheses.'); return value; }
    if (typeof token === 'number') return token;
    throw new Error('Formula contains an invalid value.');
  };
  const term = (): number => { let value = primary(); while (tokens[index] === '*' || tokens[index] === '/') { const operator = tokens[index++]; const right = primary(); value = operator === '*' ? value * right : value / right; } return value; };
  const expression = (): number => { let value = term(); while (tokens[index] === '+' || tokens[index] === '-') { const operator = tokens[index++]; const right = term(); value = operator === '+' ? value + right : value - right; } return value; };
  const result = expression();
  if (index !== tokens.length || !Number.isFinite(result)) throw new Error('Formula could not be evaluated.');
  return Math.round(result * 100) / 100;
}

export function customPidToDefinition(custom: CustomPidDefinition) {
  return { ...custom, responseHeader: custom.responseHeader, parse: (bytes: number[]) => evaluatePidFormula(custom.formula, bytes) };
}

export function parseCustomPidResponse(response: string, definition: CustomPidDefinition): number | null {
  const bytes = payloadsAfterHeader(response, definition.responseHeader).flat();
  return bytes.length ? evaluatePidFormula(definition.formula, bytes) : null;
}
