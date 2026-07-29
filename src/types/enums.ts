export enum FuelType {
  Petrol = "petrol",
  Diesel = "diesel",
  Electric = "electric",
  Hybrid = "hybrid",
  Lpg = "lpg",
}

export const FuelTypeLabels: Record<FuelType, string> = {
  [FuelType.Petrol]: "Petrol",
  [FuelType.Diesel]: "Diesel",
  [FuelType.Electric]: "Electric",
  [FuelType.Hybrid]: "Hybrid",
  [FuelType.Lpg]: "LPG",
};

export enum TransmissionType {
  Manual = "manual",
  Automatic = "automatic",
  Cvt = "cvt",
  DualClutch = "dual_clutch",
}

export const TransmissionTypeLabels: Record<TransmissionType, string> = {
  [TransmissionType.Manual]: "Manual",
  [TransmissionType.Automatic]: "Automatic",
  [TransmissionType.Cvt]: "CVT",
  [TransmissionType.DualClutch]: "Dual Clutch",
};
