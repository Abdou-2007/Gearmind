import { AIDiagnosis } from '@/types/diagnosis';
import { ScanResult } from '@/types/scan';

const faultLookupTable: Record<string, Omit<AIDiagnosis, 'isOfflineFallback'>> = {
  P0171: {
    meaning: "System Too Lean (Bank 1)",
    possibleCauses: "Vacuum leak, dirty Mass Air Flow (MAF) sensor, weak fuel pump, or clogged fuel injectors.",
    recommendedRepair: "Inspect intake hoses for vacuum leaks, clean the MAF sensor with approved spray, and check fuel pressure.",
    difficulty: "★★☆☆☆ Easy",
    estimatedCost: "$20 - $180",
    canIDrive: "Yes, but repair soon to prevent engine overheating and catalytic converter damage.",
  },
  P0300: {
    meaning: "Random / Multiple Cylinder Misfire Detected",
    possibleCauses: "Worn spark plugs, failing ignition coils, low fuel pressure, or vacuum leak.",
    recommendedRepair: "Inspect and replace spark plugs, test ignition coil resistance, and check fuel delivery.",
    difficulty: "★★★☆☆ Moderate",
    estimatedCost: "$50 - $350",
    canIDrive: "Drive with caution. Stop immediately if the Check Engine light flashes.",
  },
  P0420: {
    meaning: "Catalyst System Efficiency Below Threshold (Bank 1)",
    possibleCauses: "Failing catalytic converter, faulty downstream O2 sensor, or exhaust leak.",
    recommendedRepair: "Inspect exhaust system for leaks, test O2 sensor response, and replace catalytic converter if damaged.",
    difficulty: "★★★★☆ Advanced",
    estimatedCost: "$150 - $1,200",
    canIDrive: "Yes, vehicle is safe to drive, but emissions will be increased and fuel economy may suffer.",
  },
  P0101: {
    meaning: "Mass Air Flow (MAF) Circuit Range / Performance Problem",
    possibleCauses: "Dirty or contaminated MAF sensor element, intake air leak, or damaged wiring harness.",
    recommendedRepair: "Clean the MAF sensor element using electronic cleaner spray and inspect air filter.",
    difficulty: "★☆☆☆☆ Very Easy",
    estimatedCost: "$15 - $90",
    canIDrive: "Yes, safe to drive short distances, though acceleration may feel sluggish.",
  },
};

export function getFallbackDiagnosis(scanResult: ScanResult): AIDiagnosis {
  const allFaults = [
    ...(scanResult.faultCodes ?? []),
    ...(scanResult.pendingFaultCodes ?? []),
    ...(scanResult.permanentFaultCodes ?? []),
  ];
  if (allFaults.length === 0) {
    return {
      meaning: "No faults detected.",
      possibleCauses: "Everything appears to be working normally.",
      recommendedRepair: "No repairs required. Maintain regular service intervals for oil, filters, and fluids.",
      difficulty: "None",
      estimatedCost: "$0",
      canIDrive: "Yes, your vehicle is in good operating condition.",
      isOfflineFallback: true,
    };
  }

  const primaryFault = allFaults[0];
  const lookup = faultLookupTable[primaryFault.code];

  if (lookup) {
    return {
      ...lookup,
      isOfflineFallback: true,
    };
  }

  if (primaryFault.severity === 'critical' || primaryFault.severity === 'high') {
    return {
      meaning: `${primaryFault.title} (${primaryFault.code})`,
      possibleCauses: primaryFault.description || 'The ECU reported a significant fault that requires further testing.',
      recommendedRepair: 'Do not guess at a repair. Retrieve manufacturer service information and perform a professional diagnostic inspection.',
      difficulty: 'Unknown',
      estimatedCost: 'Unknown',
      canIDrive: 'Avoid driving until the cause and severity are confirmed, especially if the check-engine light is flashing or the vehicle behaves abnormally.',
      isOfflineFallback: true,
    };
  }

  return {
    meaning: `${primaryFault.title} (${primaryFault.code})`,
    possibleCauses: primaryFault.description || "Generic powertrain system malfunction.",
    recommendedRepair: "Perform diagnostic circuit check and inspect associated sensors/connectors.",
    difficulty: "★★☆☆☆ Easy",
    estimatedCost: "$40 - $250",
    canIDrive: "Yes, but schedule a detailed diagnostic check soon.",
    isOfflineFallback: true,
  };
}
