export const modelSettings = {
  model: 'wren-2',
  /** Where the provider cuts a response off. */
  maxOutputTokens: 120,
};

export type ModelSettings = typeof modelSettings;
