export const HEALTH_COLORS = {
  GREEN: "#4CAF50",
  AMBER: "#FFC107", 
  RED: "#F44336",
  GREY: "#BDBDBD"
} as const;

export const HEALTH_BANDS = {
  GREEN: "Green",
  AMBER: "Amber", 
  RED: "Red"
} as const;

export const SMOKING_STATUS = {
  NEVER: "Never",
  FORMER: "Former",
  CURRENT: "Current"
} as const;

export const ALCOHOL_PATTERN = {
  NONE: "None",
  MODERATE: "Moderate",
  HIGH: "High"
} as const;

export const DIET_QUALITY = {
  POOR: "Poor",
  AVERAGE: "Average",
  GOOD: "Good"
} as const;

export const EXERCISE_LEVEL = {
  NONE: "None",
  LIGHT: "Light",
  MODERATE: "Moderate",
  VIGOROUS: "Vigorous"
} as const;

export const USER_ROLES = {
  ADMIN: "admin",
  NURSE: "nurse",
  CLIENT: "client"
} as const;

export const VISIT_STATUS = {
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled"
} as const;

// Default thresholds for development
export const DEFAULT_THRESHOLDS = {
  bmi: { greenMax: 24.9, amberMax: 29.9, unit: "kg/m²" },
  whr: { greenMax: 0.49, amberMax: 0.54, unit: "ratio" },
  bp_sys: { greenMax: 129, amberMax: 139, unit: "mmHg" },
  bp_dia: { greenMax: 84, amberMax: 89, unit: "mmHg" },
  hdl: { greenMax: 1.0, amberMax: 0.9, unit: "mmol/L", higherIsBetter: true },
  chol_ratio: { greenMax: 4.5, amberMax: 5.5, unit: "ratio" },
  glucose: { greenMax: 7.7, amberMax: 11.0, unit: "mmol/L" },
  hr: { greenMin: 60, greenMax: 100, unit: "bpm" }
} as const;
