export interface Battery {
  id: string;
  name: string;
  brand: string;
  capacityWh: number;
  efficiency: number; // 0.0 to 1.0
  amazonLink: string;
  price?: number; // Optional, for manual price updates
  weight?: number; // in pounds
  dimensions?: string;
}

export interface CPAPModel {
  id: string;
  name: string;
  brand: string;
  powerNoHumidifier: number; // watts
  powerWithHumidifier: number; // watts
  notes?: string;
}

export interface CalculationResult {
  battery: Battery;
  runtimeHours: number;
  runtimeDisplay: string; // "8h 30m" format
  isRecommended: boolean;
}

export interface CalculationInput {
  cpapModel: CPAPModel | null;
  customWattage?: number;
  useHumidifier: boolean;
  useHeatedTube: boolean;
  use12V: boolean;
  minimumHours: number;
}
