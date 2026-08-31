import { FuelType } from '../../types/enums';

/**
 * VIN decoding via NHTSA's vPIC API. Free, no key required.
 * Docs: https://vpic.nhtsa.dot.gov/api/
 *
 * Important: a 200 OK response does NOT mean the decode is trustworthy.
 * vPIC returns semantic errors in the result's ErrorCode field even on
 * HTTP 200. ErrorCode "0" is a clean decode. "1" means a wrong check
 * digit but a usable partial decode. Most other codes mean the VIN
 * couldn't be reliably decoded (e.g. "6" = incomplete VIN) -- those are
 * treated as failures here rather than silently returning garbage
 * fields, consistent with ARCHITECTURE.md's rule against fabricating
 * data the app doesn't actually have.
 */

export interface VinDecodeResult {
  brand?: string;
  model?: string;
  year?: number;
  engine?: string;
  fuelType?: FuelType;
  /** Full raw NHTSA result, kept for debugging/future use. */
  raw: Record<string, unknown>;
}

const ACCEPTABLE_ERROR_CODES = new Set(['0', '1']);

export async function decodeVin(vin: string): Promise<VinDecodeResult> {
  const cleaned = vin.trim().toUpperCase();

  if (cleaned.length !== 17) {
    throw new Error('VIN must be exactly 17 characters.');
  }

  const url = `https://vpic.nhtsa.dot.gov/api/vehicles/decodevinvalues/${encodeURIComponent(
    cleaned
  )}?format=json`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`VIN decode request failed (HTTP ${response.status}).`);
  }

  const data = await response.json();
  const result = data?.Results?.[0];

  if (!result) {
    throw new Error('VIN decode returned no result.');
  }

  const errorCode = String(result.ErrorCode ?? '');
  if (!ACCEPTABLE_ERROR_CODES.has(errorCode)) {
    const message = result.ErrorText || `VIN decode was unreliable (code ${errorCode}).`;
    throw new Error(message);
  }

  return {
    brand: cleanField(result.Make),
    model: cleanField(result.Model),
    year: result.ModelYear ? Number(result.ModelYear) : undefined,
    engine: buildEngineString(result),
    fuelType: mapFuelType(result.FuelTypePrimary),
    raw: result,
  };
}

/** NHTSA sometimes returns "Not Applicable" or empty string instead of omitting a field. */
function cleanField(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed || trimmed.toLowerCase() === 'not applicable') return undefined;
  return trimmed;
}

/**
 * Builds a human-readable engine summary from whatever engine-related
 * fields vPIC actually returned (coverage varies a lot by manufacturer
 * and model year). Returns undefined rather than a partial/misleading
 * string if nothing usable came back.
 */
export function buildEngineString(result: Record<string, unknown>): string | undefined {
  const parts: string[] = [];

  const displacement = cleanField(result.DisplacementL);
  if (displacement) parts.push(`${displacement}L`);

  const cylinders = cleanField(result.EngineCylinders);
  if (cylinders) parts.push(`${cylinders}-cyl`);

  const engineModel = cleanField(result.EngineModel);
  if (engineModel) parts.push(engineModel);

  return parts.length > 0 ? parts.join(' ') : undefined;
}

/**
 * Maps NHTSA's free-text FuelTypePrimary values to our FuelType enum.
 * Returns undefined (rather than guessing) for anything that doesn't
 * clearly match a known pattern -- an unset field is honest, a wrong
 * guess is not.
 */
export function mapFuelType(nhtsaFuelType: unknown): FuelType | undefined {
  const cleaned = cleanField(nhtsaFuelType);
  if (!cleaned) return undefined;

  const normalized = cleaned.toLowerCase();

  if (normalized.includes('electric')) return FuelType.Electric;
  if (normalized.includes('hybrid')) return FuelType.Hybrid;
  if (normalized.includes('diesel')) return FuelType.Diesel;
  if (
    normalized.includes('compressed natural gas') ||
    normalized.includes('cng') ||
    normalized.includes('liquefied petroleum') ||
    normalized.includes('lpg') ||
    normalized.includes('propane')
  ) {
    return FuelType.Lpg;
  }
  if (normalized.includes('gasoline') || normalized.includes('flexible fuel')) {
    return FuelType.Petrol;
  }

  return undefined;
}