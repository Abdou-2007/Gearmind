/** Payloads with ATH0/ATS1/ATCAF1, including ELM numbered multiline replies. */
export function elmPayloads(response: string): number[][] {
  const result: number[][] = [];
  let assembled: number[] | null = null;
  let nextIndex = 0;
  let expectedLength: number | null = null;
  const flush = () => {
    if (assembled && (expectedLength === null || assembled.length >= expectedLength)) {
      result.push(expectedLength === null ? assembled : assembled.slice(0, expectedLength));
    }
    assembled = null;
    nextIndex = 0;
    expectedLength = null;
  };
  for (const raw of response.split(/[\r\n]+/)) {
    const line = raw.trim().toUpperCase();
    if (/^[0-9A-F]{3}$/.test(line)) { flush(); expectedLength = parseInt(line, 16); continue; }
    const numbered = line.match(/^([0-9A-F]+):\s*(.*)$/);
    const body = numbered ? numbered[2] : line;
    if (!/^[0-9A-F]{2}(?:\s+[0-9A-F]{2})*$/.test(body)) continue;
    const bytes = body.split(/\s+/).map(value => parseInt(value, 16));
    if (!numbered) { flush(); result.push(bytes); continue; }
    const index = parseInt(numbered[1], 16);
    if (index === 0) { if (assembled) flush(); assembled = []; nextIndex = 0; }
    if (!assembled || index !== nextIndex) { assembled = null; continue; }
    assembled.push(...bytes);
    nextIndex++;
  }
  flush();
  return result;
}

export function payloadsAfterHeader(response: string, header: number[]): number[][] {
  return elmPayloads(response)
    .filter(bytes => header.every((value, index) => bytes[index] === value))
    .map(bytes => bytes.slice(header.length));
}

export function decodeVinResponse(response: string): string | null {
  const records = payloadsAfterHeader(response, [0x49, 0x02]);
  let data: number[] = [];
  let nextIndex = 1;
  for (const record of records) {
    if (record[0] === 1) { data = []; nextIndex = 1; }
    if (record[0] !== nextIndex++) { data = []; continue; }
    data.push(...record.slice(1));
    const text = String.fromCharCode(...data).replace(/^\0+/, '');
    if (/^[A-HJ-NPR-Z0-9]{17}$/.test(text)) return text;
  }
  return null;
}
