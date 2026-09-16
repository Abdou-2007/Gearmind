const READ_ONLY_COMMANDS = /^(AT(?:DPN|DP|RV|I|@1|WS|SP\s*[0-9A-Z]*)|01[0-9A-F]{2}|02[0-9A-F]{2,4}|03|07|09(?:0[2-4])?|0A)$/i;
const NEVER_ALLOW = /^(04|05|06|08|10|11|14|19|27|2E|31|34|35|36|37|3B|3D|85|AT(?:Z|WS|PC|H|E|L|S|CAF|CRA|CFC|SH|SW|MA|MT|AT|PP|IGN|FE))(?:$|\b)/i;

export function normalizeCommand(value: string): string {
  return value.trim().replace(/\s+/g, '').toUpperCase();
}

export function isSafeReadOnlyCommand(value: string): boolean {
  const command = normalizeCommand(value);
  if (!command || command.length > 24 || NEVER_ALLOW.test(command)) return false;
  return READ_ONLY_COMMANDS.test(command);
}

export function validateReadOnlyCommand(value: string): string {
  const command = normalizeCommand(value);
  if (!isSafeReadOnlyCommand(command)) {
    throw new Error('Only read-only OBD-II commands are allowed here. ECU write, reset, coding, and service commands are blocked.');
  }
  return command;
}
