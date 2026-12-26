/**
 * Words that a page can't do without although they name its answer, by Problem. A page that has any
 * other name of its pattern stops the build, so add one here only when the statement needs it.
 */
export const neededWords: Readonly<Record<string, readonly string[]>> = {
  // The function to write.
  'connect-once': ['once'],
  'save-while-drawing': ['throttle'],
  'search-as-you-type': ['debounce'],
  // What the statement's example calls the result.
  'undo-and-redo': ['history'],
  // The type of the function's parameter.
  'check-the-forecast': ['unknown'],
};
