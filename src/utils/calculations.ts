import type { Battery, CalculationResult, CalculationInput, CPAPModel } from '../types';

// Power calculation multipliers based on real-world data
const POWER_MULTIPLIERS = {
  // 12V adapter efficiency gain (based on your ResMed AutoSet 10 research)
  adapter12V: 0.75, // 25% reduction in power consumption
  
  // Heated tube adds approximately 15-20W depending on base power
  heatedTubeAddition: (basePower: number) => Math.round(basePower * 0.4), // ~40% of base power
  
  // Combined humidifier + heated tube is slightly less than sum of parts
  combinedEfficiency: 0.9 // 10% efficiency when using both
};

/**
 * Calculate CPAP power consumption based on configuration
 */
export function calculateCPAPPower(
  model: CPAPModel, 
  useHumidifier: boolean, 
  useHeatedTube: boolean, 
  use12V: boolean
): number {
  // Start with base power
  let power = useHumidifier ? model.powerWithHumidifier : model.powerNoHumidifier;
  
  // Add heated tube power if needed (and not already included in humidifier power)
  if (useHeatedTube && !useHumidifier) {
    const heatedTubeAddition = POWER_MULTIPLIERS.heatedTubeAddition(model.powerNoHumidifier);
    power = model.powerNoHumidifier + heatedTubeAddition;
  } else if (useHeatedTube && useHumidifier) {
    // When using both, add heated tube power to humidifier power with efficiency factor
    const heatedTubeAddition = POWER_MULTIPLIERS.heatedTubeAddition(model.powerNoHumidifier);
    const combinedPower = model.powerWithHumidifier + heatedTubeAddition;
    power = Math.round(combinedPower * POWER_MULTIPLIERS.combinedEfficiency);
  }
  
  // Apply 12V adapter efficiency if selected
  if (use12V) {
    power = Math.round(power * POWER_MULTIPLIERS.adapter12V);
  }
  
  return power;
}

export function calculateBatteryRuntime(
  battery: Battery,
  cpapWattage: number
): number {
  // Formula: runtime_hours = (battery_capacity_Wh × inverter_efficiency) / cpap_power_consumption_W
  return (battery.capacityWh * battery.efficiency) / cpapWattage;
}

export function formatRuntime(hours: number): string {
  if (hours < 1) {
    const minutes = Math.round(hours * 60);
    return `${minutes}m`;
  }
  
  const wholeHours = Math.floor(hours);
  const minutes = Math.round((hours - wholeHours) * 60);
  
  if (minutes === 0) {
    return `${wholeHours}h`;
  }
  
  return `${wholeHours}h ${minutes}m`;
}

export function getCPAPWattage(input: CalculationInput): number {
  if (input.customWattage && input.customWattage > 0) {
    return input.customWattage;
  }
  
  if (!input.cpapModel) {
    throw new Error('No CPAP model or custom wattage provided');
  }
  
  return calculateCPAPPower(
    input.cpapModel,
    input.useHumidifier,
    input.useHeatedTube,
    input.use12V
  );
}

export function calculateCompatibleBatteries(
  batteries: Battery[],
  input: CalculationInput
): CalculationResult[] {
  const cpapWattage = getCPAPWattage(input);
  
  const results: CalculationResult[] = batteries.map(battery => {
    const runtimeHours = calculateBatteryRuntime(battery, cpapWattage);
    const isRecommended = runtimeHours >= input.minimumHours;
    
    return {
      battery,
      runtimeHours,
      runtimeDisplay: formatRuntime(runtimeHours),
      isRecommended
    };
  });
  
  // Sort by runtime (descending)
  return results.sort((a, b) => b.runtimeHours - a.runtimeHours);
}

export function getRecommendationLevel(runtimeHours: number, minimumHours: number): 'excellent' | 'good' | 'adequate' | 'insufficient' {
  const ratio = runtimeHours / minimumHours;
  
  if (ratio >= 2) return 'excellent';
  if (ratio >= 1.5) return 'good';
  if (ratio >= 1) return 'adequate';
  return 'insufficient';
}
