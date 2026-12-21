import rawClassNames from '../../assets/models/class_names.json';

export type SupportedLanguage = 'fr' | 'en';

export interface LocalizedText {
  fr: string;
  en: string;
}

export interface ParsedClassLabel {
  raw: string;
  rawCrop: string;
  rawCondition: string;
  crop: LocalizedText;
  condition: LocalizedText;
  healthy: boolean;
}

const CROP_LABELS: Record<string, LocalizedText> = {
  apple: { en: 'Apple', fr: 'Pommier' },
  blueberry: { en: 'Blueberry', fr: 'Myrtille' },
  'cherry (including sour)': {
    en: 'Cherry (incl. sour)',
    fr: 'Cerisier (y compris acide)',
  },
  'corn (maize)': { en: 'Corn (maize)', fr: 'Maïs' },
  grape: { en: 'Grape', fr: 'Vigne' },
  orange: { en: 'Orange', fr: 'Oranger' },
  peach: { en: 'Peach', fr: 'Pêcher' },
  'pepper, bell': { en: 'Bell pepper', fr: 'Poivron' },
  potato: { en: 'Potato', fr: 'Pomme de terre' },
  raspberry: { en: 'Raspberry', fr: 'Framboisier' },
  soybean: { en: 'Soybean', fr: 'Soja' },
  squash: { en: 'Squash', fr: 'Courge' },
  strawberry: { en: 'Strawberry', fr: 'Fraisier' },
  tomato: { en: 'Tomato', fr: 'Tomate' },
};

const CONDITION_LABELS: Record<string, LocalizedText> = {
  healthy: { en: 'Healthy', fr: 'Sain' },
  'apple scab': { en: 'Apple scab', fr: 'Tavelure du pommier' },
  'black rot': { en: 'Black rot', fr: 'Pourriture noire' },
  'cedar apple rust': {
    en: 'Cedar apple rust',
    fr: 'Rouille de Virginie',
  },
  'powdery mildew': { en: 'Powdery mildew', fr: 'Oïdium' },
  'cercospora leaf spot gray leaf spot': {
    en: 'Cercospora / gray leaf spot',
    fr: 'Cercosporiose et tache grise',
  },
  'common rust': { en: 'Common rust', fr: 'Rouille commune' },
  'northern leaf blight': {
    en: 'Northern leaf blight',
    fr: 'Brûlure foliaire nordique',
  },
  'esca (black measles)': {
    en: 'Esca (black measles)',
    fr: 'Esca (rougeot parasitaire)',
  },
  'leaf blight (isariopsis leaf spot)': {
    en: 'Isariopsis leaf spot',
    fr: 'Tache d’Isariopsis',
  },
  'haunglongbing (citrus greening)': {
    en: 'Huanglongbing (citrus greening)',
    fr: 'Huanglongbing (verdissement des agrumes)',
  },
  'bacterial spot': { en: 'Bacterial spot', fr: 'Tache bactérienne' },
  'early blight': {
    en: 'Early blight',
    fr: 'Alternariose (brûlure précoce)',
  },
  'late blight': { en: 'Late blight', fr: 'Mildiou' },
  'leaf scorch': { en: 'Leaf scorch', fr: 'Brûlure foliaire' },
  'leaf mold': { en: 'Leaf mold', fr: 'Moisissure des feuilles' },
  'septoria leaf spot': { en: 'Septoria leaf spot', fr: 'Septoriose' },
  'spider mites two-spotted spider mite': {
    en: 'Two-spotted spider mite',
    fr: 'Tétranyque à deux points',
  },
  'target spot': { en: 'Target spot', fr: 'Tache cible' },
  'tomato yellow leaf curl virus': {
    en: 'Yellow leaf curl virus',
    fr: 'Virus de la cuillère des feuilles (TYLCV)',
  },
  'tomato mosaic virus': {
    en: 'Tomato mosaic virus',
    fr: 'Virus de la mosaïque de la tomate',
  },
};

const SMALL_WORDS = new Set([
  'a',
  'an',
  'and',
  'at',
  'by',
  'for',
  'from',
  'in',
  'of',
  'on',
  'the',
  'to',
  'with',
]);

function cleanToken(value: string): string {
  return value
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .replace(/\s+([,.)])/g, '$1')
    .replace(/[\s_]+$/g, '')
    .trim();
}

function lookupKey(value: string): string {
  return cleanToken(value).toLowerCase();
}

function titleCase(value: string): string {
  return cleanToken(value)
    .toLowerCase()
    .split(' ')
    .map((word, index) => {
      if (word.length === 0) return word;
      if (index > 0 && SMALL_WORDS.has(word)) return word;
      if (word === 'tylcv') return 'TYLCV';
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(' ');
}

export const CLASS_NAMES: readonly string[] = Array.isArray(rawClassNames)
  ? (rawClassNames as string[])
  : [];

export const CLASS_COUNT = CLASS_NAMES.length;

export function parseClassLabel(raw: string): ParsedClassLabel {
  const separatorIndex = raw.indexOf('___');
  const rawCrop =
    separatorIndex >= 0 ? raw.slice(0, separatorIndex) : raw;
  const rawCondition =
    separatorIndex >= 0 ? raw.slice(separatorIndex + 3) : '';

  const cropKey = lookupKey(rawCrop);
  const conditionKey = lookupKey(rawCondition);

  const crop =
    CROP_LABELS[cropKey] ?? {
      en: titleCase(rawCrop) || 'Unknown crop',
      fr: titleCase(rawCrop) || 'Culture inconnue',
    };

  const condition =
    CONDITION_LABELS[conditionKey] ?? {
      en: titleCase(rawCondition) || 'Unknown condition',
      fr: titleCase(rawCondition) || 'Condition inconnue',
    };

  return {
    raw,
    rawCrop: cleanToken(rawCrop),
    rawCondition: cleanToken(rawCondition),
    crop,
    condition,
    healthy:
      conditionKey === 'healthy' ||
      conditionKey.endsWith(' healthy') ||
      conditionKey === 'sain',
  };
}

export function getLocalizedText(
  text: LocalizedText,
  language: string,
): string {
  return language.toLowerCase().startsWith('fr') ? text.fr : text.en;
}
