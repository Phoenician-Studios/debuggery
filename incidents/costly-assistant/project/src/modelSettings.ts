export const modelSettings = {
  model: 'wren-2',
  /** Where the provider cuts a response off. */
  maxOutputTokens: 400,
};

export type ModelSettings = typeof modelSettings;
