export enum CalculationMethod {
  ShiaIthnaAshari = 0,
  Karachi = 1,
  ISNA = 2,
  MWL = 3,
  UmmAlQura = 4,
  Egypt = 5,
  Custom = 99,
}

export enum AsrSchool {
  Standard = 0,
  Hanafi = 1,
}

export enum HighLatitudeMethod {
  MiddleOfTheNight = 1,
  SeventhOfTheNight = 2,
  AngleBased = 3,
}

export const DEFAULT_CALCULATION_METHOD = CalculationMethod.MWL;
export const DEFAULT_ASR_SCHOOL = AsrSchool.Standard;
export const DEFAULT_HIGH_LATITUDE_METHOD = HighLatitudeMethod.AngleBased;

export const CALCULATION_METHOD_LABELS: Record<CalculationMethod, string> = {
  [CalculationMethod.ShiaIthnaAshari]: 'Shia Ithna-Ashari',
  [CalculationMethod.Karachi]: 'University of Islamic Sciences, Karachi',
  [CalculationMethod.ISNA]: 'Islamic Society of North America (ISNA)',
  [CalculationMethod.MWL]: 'Muslim World League',
  [CalculationMethod.UmmAlQura]: 'Umm Al-Qura University, Makkah',
  [CalculationMethod.Egypt]: 'Egyptian General Authority of Survey',
  [CalculationMethod.Custom]: 'Custom',
};

export function resolveCalculationMethodId(method?: CalculationMethod): number {
  if (typeof method === 'number') {
    return method;
  }

  return DEFAULT_CALCULATION_METHOD;
}
