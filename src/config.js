export const MODELS = [
  'anthropic.claude-sonnet-4-20250514-v1:0',
  'anthropic.claude-sonnet-4-5-20250929-v1:0'
];

export const TEST_SIZES = {
  small: { name: 'small', targetTokens: 5000 },
  medium: { name: 'medium', targetTokens: 50000 },
  large: { name: 'large', targetTokens: 100000 },
  extraLarge: { name: 'extraLarge', targetTokens: 150000 },
  superExtraLarge: { name: 'superExtraLarge', targetTokens: 200000 }
};

export const REQUESTS_PER_TEST = 10;
