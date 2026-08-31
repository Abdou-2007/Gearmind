import { describe, it, expect } from 'vitest';
import { buildEngineString, mapFuelType } from '../vin/decodeVin';
import { FuelType } from '../../types/enums';

describe('buildEngineString', () => {
  it('combines displacement, cylinders, and engine model when all present', () => {
    const result = buildEngineString({
      DisplacementL: '2.0',
      EngineCylinders: '4',
      EngineModel: 'K20C',
    });
    expect(result).toBe('2.0L 4-cyl K20C');
  });

  it('handles missing fields gracefully', () => {
    const result = buildEngineString({ DisplacementL: '1.6', EngineCylinders: '', EngineModel: '' });
    expect(result).toBe('1.6L');
  });

  it('treats "Not Applicable" as missing', () => {
    const result = buildEngineString({
      DisplacementL: 'Not Applicable',
      EngineCylinders: '4',
      EngineModel: '',
    });
    expect(result).toBe('4-cyl');
  });

  it('returns undefined when nothing usable is present', () => {
    const result = buildEngineString({ DisplacementL: '', EngineCylinders: '', EngineModel: '' });
    expect(result).toBeUndefined();
  });
});

describe('mapFuelType', () => {
  it('maps Gasoline to Petrol', () => {
    expect(mapFuelType('Gasoline')).toBe(FuelType.Petrol);
  });

  it('maps Diesel to Diesel', () => {
    expect(mapFuelType('Diesel')).toBe(FuelType.Diesel);
  });

  it('maps Electric to Electric', () => {
    expect(mapFuelType('Electric')).toBe(FuelType.Electric);
  });

  it('maps hybrid variants to Hybrid', () => {
    expect(mapFuelType('Gasoline Hybrid')).toBe(FuelType.Hybrid);
  });

  it('maps CNG/LPG variants to Lpg', () => {
    expect(mapFuelType('Compressed Natural Gas (CNG)')).toBe(FuelType.Lpg);
    expect(mapFuelType('Liquefied Petroleum Gas (LPG)')).toBe(FuelType.Lpg);
  });

  it('maps Flexible Fuel to Petrol', () => {
    expect(mapFuelType('Flexible Fuel Vehicle (FFV)')).toBe(FuelType.Petrol);
  });

  it('returns undefined for unrecognized values instead of guessing', () => {
    expect(mapFuelType('Some Unknown Future Fuel')).toBeUndefined();
  });

  it('returns undefined for "Not Applicable"', () => {
    expect(mapFuelType('Not Applicable')).toBeUndefined();
  });

  it('returns undefined for missing/empty input', () => {
    expect(mapFuelType(undefined)).toBeUndefined();
    expect(mapFuelType('')).toBeUndefined();
  });
});