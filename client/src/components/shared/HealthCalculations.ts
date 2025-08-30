import { DEFAULT_THRESHOLDS } from "@/lib/constants";

export interface HealthMetric {
  value: number;
  band: "Green" | "Amber" | "Red";
  unit: string;
  advice: string;
}

export function calculateBMI(heightCm: number, weightKg: number): number {
  const heightM = heightCm / 100;
  return weightKg / (heightM * heightM);
}

export function calculateWaistHeightRatio(waistCm: number, heightCm: number): number {
  return waistCm / heightCm;
}

export function calculateCholesterolRatio(totalChol: number, hdl: number): number {
  return totalChol / hdl;
}

export function calculateBPAverage(readings: Array<{ sys: number; dia: number }>): { sys: number; dia: number } {
  if (readings.length === 0) return { sys: 0, dia: 0 };
  
  const validReadings = readings.filter(r => r.sys > 0 && r.dia > 0);
  if (validReadings.length === 0) return { sys: 0, dia: 0 };

  const totalSys = validReadings.reduce((sum, r) => sum + r.sys, 0);
  const totalDia = validReadings.reduce((sum, r) => sum + r.dia, 0);
  
  return {
    sys: Math.round(totalSys / validReadings.length),
    dia: Math.round(totalDia / validReadings.length),
  };
}

export function getHealthBand(value: number, metric: string, thresholds?: any): "Green" | "Amber" | "Red" {
  const threshold = thresholds?.[metric] || DEFAULT_THRESHOLDS[metric as keyof typeof DEFAULT_THRESHOLDS];
  
  if (!threshold) return "Green";

  // Special handling for HDL (higher is better)
  if (metric === "hdl" && threshold.higherIsBetter) {
    if (value >= threshold.greenMax) return "Green";
    if (value >= threshold.amberMax) return "Amber";
    return "Red";
  }

  // Special handling for heart rate (range-based)
  if (metric === "hr" && threshold.greenMin && threshold.greenMax) {
    if (value >= threshold.greenMin && value <= threshold.greenMax) return "Green";
    return "Amber";
  }

  // Standard logic (lower is better)
  if (value <= threshold.greenMax) return "Green";
  if (value <= threshold.amberMax) return "Amber";
  return "Red";
}

export function getHealthAdvice(band: "Green" | "Amber" | "Red", metric: string): string {
  const advice = {
    bmi: {
      Green: "Your BMI is in the healthy range. Maintain your current weight through balanced diet and regular exercise.",
      Amber: "Your BMI indicates you may be overweight. Consider adopting a healthier diet and increasing physical activity.",
      Red: "Your BMI indicates obesity. We recommend consulting with a healthcare provider for a weight management plan."
    },
    bp_sys: {
      Green: "Your blood pressure is in the normal range. Continue maintaining a healthy lifestyle.",
      Amber: "Your blood pressure is elevated. Monitor regularly and consider lifestyle modifications.",
      Red: "Your blood pressure is high. Please consult with a healthcare provider for proper management."
    },
    bp_dia: {
      Green: "Your diastolic blood pressure is normal. Keep up the good work!",
      Amber: "Your diastolic blood pressure is slightly elevated. Monitor and consider lifestyle changes.",
      Red: "Your diastolic blood pressure is high. Seek medical attention for proper evaluation."
    },
    hdl: {
      Green: "Your HDL (good) cholesterol level is healthy. Continue your current lifestyle.",
      Amber: "Your HDL cholesterol could be higher. Consider increasing physical activity and healthy fats intake.",
      Red: "Your HDL cholesterol is low. Consult with a healthcare provider about improving your cholesterol profile."
    },
    chol_ratio: {
      Green: "Your cholesterol ratio is in a healthy range. Maintain your current diet and exercise habits.",
      Amber: "Your cholesterol ratio indicates some risk. Consider dietary modifications to improve your lipid profile.",
      Red: "Your cholesterol ratio indicates increased cardiovascular risk. Please consult with a healthcare provider."
    },
    glucose: {
      Green: "Your glucose level is normal. Continue maintaining a balanced diet and active lifestyle.",
      Amber: "Your glucose level is elevated. Consider reducing sugar intake and increasing physical activity.",
      Red: "Your glucose level is high. Please consult with a healthcare provider for diabetes screening."
    },
    hr: {
      Green: "Your heart rate is in the normal range for adults at rest.",
      Amber: "Your heart rate is outside the typical range. This may be normal for you, but consider discussing with a healthcare provider.",
      Red: "Your heart rate requires attention. Please consult with a healthcare provider."
    }
  };

  return advice[metric as keyof typeof advice]?.[band] || "Please consult with a healthcare provider for interpretation.";
}
