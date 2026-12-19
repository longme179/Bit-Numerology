export type NumerologySystem = 'phillips' | 'modern' | 'chaldean';
export type YRuleMode = 'decoz' | 'strict';
export type ThemeMode = 'day' | 'dusk' | 'night';

export interface BirthInput {
  familyMiddleName: string;
  givenName: string;
  nickname?: string;
  birthDate: string; // YYYY-MM-DD
  yRule?: YRuleMode;
  referenceDate?: string; // YYYY-MM-DD (defaults to today)
}

export interface ParsedDate {
  year: number;
  month: number;
  day: number;
}

export interface LetterTrace {
  char: string;
  value: number;
  isVowel: boolean;
  isY: boolean;
  yReason?: string;
}

export interface WordTrace {
  word: string;
  letters: LetterTrace[];
  allSum: number;
  vowelSum: number;
  consonantSum: number;
}

export interface StepTrace {
  title: string;
  formula: string;
  steps: string[];
  words?: WordTrace[];
  note?: string;
}

export interface NumberMetric {
  value: number;
  display: string;
  base: number;
  isMaster?: boolean;
  karmicDebt?: 13 | 14 | 16 | 19;
  compound?: number;
  trace: StepTrace;
}

export interface ArrowInfo {
  id: string;
  digits: [number, number, number];
  kind: 'strength' | 'weakness';
  nameVi: string;
  shortDesc: string;
}

export interface Grid3x3Data {
  counts: Record<number, number>; // keys 1..9
  strengthArrows: ArrowInfo[];
  weaknessArrows: ArrowInfo[];
  isolatedNumbers: number[];
}

export interface PeakCycle {
  index: 1 | 2 | 3 | 4;
  value: number;
  display: string;
  startAge: number;
  endAge: number | null;
  peakAge: number;
  peakYear: number;
  trace: string;
}

export interface ChallengeCycle {
  index: 1 | 2 | 3 | 4;
  value: number;
  label: string;
  trace: string;
}

export interface PeriodCycle {
  index: 1 | 2 | 3;
  value: number;
  display: string;
  ageRange: string;
}

export interface PersonalCycles {
  referenceDate: string;
  personalYear: NumberMetric;
  personalMonth: NumberMetric;
  personalDay: NumberMetric;
  wave9Years: Array<{ year: number; personalYear: number; isCurrent: boolean }>;
}

export interface PhillipsResult {
  system: 'phillips';
  rulingNumber: NumberMetric;
  birthChart: Grid3x3Data;
  nameChart: Grid3x3Data;
  combinedChart: Grid3x3Data;
  pyramids: PeakCycle[];
  cycles: PersonalCycles;
}

export interface ModernResult {
  system: 'modern';
  yRule: YRuleMode;
  lifePath: NumberMetric;
  expression: NumberMetric;
  soulUrge: NumberMetric;
  personality: NumberMetric;
  birthday: NumberMetric;
  maturity: NumberMetric;
  balance: NumberMetric;
  rationalThought: NumberMetric;
  hiddenPassion: { digits: number[]; maxCount: number; counts: Record<number, number> };
  karmicLessons: number[];
  subconsciousSelf: number;
  bridges: {
    lifePathExpression: number;
    soulPersonality: number | null;
  };
  karmicDebts: Array<{ code: '13/4' | '14/5' | '16/7' | '19/1'; source: string }>;
  periodCycles: PeriodCycle[];
  pinnacles: PeakCycle[];
  challenges: ChallengeCycle[];
  cycles: PersonalCycles;
}

export interface PlanetaryRuler {
  number: number;
  western: string;
  vedic: string;
  element: string;
}

export interface ChaldeanWordResult {
  word: string;
  rawSum: number;
  compound: number | null; // 10..52 if >= 10
  single: number;
  letters: LetterTrace[];
}

export interface LoShuPlane {
  id: string;
  digits: [number, number, number];
  kind: 'horizontal' | 'vertical' | 'diagonal';
  nameVi: string;
  complete: boolean;
}

export interface ChaldeanResult {
  system: 'chaldean';
  activeNameUsed: string;
  activeNameSource: 'nickname' | 'givenName';
  psychicNumber: NumberMetric;
  destinyNumber: NumberMetric;
  psychicPlanet: PlanetaryRuler;
  destinyPlanet: PlanetaryRuler;
  words: ChaldeanWordResult[];
  cheiroName: NumberMetric;
  goodmanName: NumberMetric;
  fullBirthNameGoodman: NumberMetric;
  loShu: {
    counts: Record<number, number>;
    planes: LoShuPlane[];
  };
}

export interface ComparisonDiff {
  topic: string;
  phillips: string;
  modern: string;
  chaldean: string;
  explanation: string;
}

export interface ComparisonResult {
  hasCoreDifference: boolean;
  diffs: ComparisonDiff[];
}

export interface RelativeAgeInfo {
  quarter: 1 | 2 | 3 | 4;
  quarterLabelVi: string;
  effectStrength: string;
  summaryVi: string;
  adviceVi: string;
  citation: string;
}

export interface SeasonChronotypeInfo {
  seasonVi: string;
  chronotypeLeanVi: string;
  summaryVi: string;
  caveatVi: string;
  citation: string;
}

export interface NamePhoneticsInfo {
  nameAnalyzed: string;
  softCount: number;
  sharpCount: number;
  softnessIndex: number; // -100..+100
  softPct: number; // 0..100
  profileLabelVi: string;
  impressionVi: string;
  caveatVi: string;
  citation: string;
}

export interface DevelopmentalStageInfo {
  age: number;
  stageTitleVi: string;
  frameworkVi: string;
  focusVi: string;
  narrativePromptsVi: [string, string];
  citation: string;
}

export interface TipiTraitScore {
  key: 'openness' | 'conscientiousness' | 'extraversion' | 'agreeableness' | 'emotionalStability';
  code: 'O' | 'C' | 'E' | 'A' | 'ES';
  labelVi: string;
  score: number; // 1.0..7.0
  pct: number; // 0..100
  levelVi: 'Thấp' | 'Trung bình' | 'Cao';
  summaryVi: string;
}

export interface TipiBigFiveResult {
  traits: TipiTraitScore[];
  citation: string;
}

export interface ScienceLensResult {
  relativeAge: RelativeAgeInfo;
  chronotype: SeasonChronotypeInfo;
  phonetics: NamePhoneticsInfo;
  lifeStage: DevelopmentalStageInfo;
}

export type CompatibilityDynamics = 'harmony' | 'complement' | 'challenge';

export interface SoloLoveProfile {
  coreDisplay: string;
  coreProfile: {
    key: string;
    styleTitleVi: string;
    emotionalNeedVi: string;
    strengthsVi: string;
    blindSpotVi: string;
    idealPartnerHintVi: string;
  };
  soulDisplay: string;
  soulNeedVi: string;
  personalityDisplay: string;
  firstImpressionVi: string;
  chaldeanPlanetVi: string;
  personalYearNum: number;
  personalYearLoveVi: string;
}

export interface CoupleAxisComparison {
  axisVi: string;
  valueA: string;
  valueB: string;
  dynamics: CompatibilityDynamics;
  dynamicsLabelVi: string;
  explanationVi: string;
}

export interface CoupleCompatibilityResult {
  personALabel: string;
  personBLabel: string;
  phillips: {
    rulingA: string;
    rulingB: string;
    dynamics: CompatibilityDynamics;
    dynamicsLabelVi: string;
    summaryVi: string;
    sharedDigits: number[];
    aFillsForB: number[];
    bFillsForA: number[];
    arrowsAFilledByB: string[];
    arrowsBFilledByA: string[];
  };
  modern: {
    axes: CoupleAxisComparison[];
    coupleBridge: number;
    bridgeNoteVi: string;
  };
  chaldean: {
    destinyA: string;
    destinyB: string;
    destinyEval: { dynamics: CompatibilityDynamics; labelVi: string; detailVi: string };
    psychicA: string;
    psychicB: string;
    psychicEval: { dynamics: CompatibilityDynamics; labelVi: string; detailVi: string };
  };
  science: {
    ageStageNoteVi: string;
    chronotypeNoteVi: string;
    groundingNoteVi: string;
  };
}

export interface FullReading {
  input: Required<Pick<BirthInput, 'familyMiddleName' | 'givenName' | 'birthDate' | 'yRule' | 'referenceDate'>> & {
    nickname: string;
    fullBirthName: string;
  };
  phillips: PhillipsResult;
  modern: ModernResult;
  chaldean: ChaldeanResult;
  comparison: ComparisonResult;
  science: ScienceLensResult;
}
