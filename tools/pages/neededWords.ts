/**
 * Words that a page can't do without although they name its answer, by address. A page that has any
 * other name for its answer stops the build, so add one here only when its text needs it.
 */
export const neededWords: Readonly<Record<string, readonly string[]>> = {
  // Parts of the system, which its numbers are about.
  '/labs/ticket-sale': ['The servers', 'The database'],
  '/labs/short-links': ['The database'],
  // The function to write.
  '/problems/connect-once': ['once'],
  '/problems/save-while-drawing': ['throttle'],
  '/problems/search-as-you-type': ['debounce'],
  // What the statement's example calls the result.
  '/problems/undo-and-redo': ['history'],
  // The type of the function's parameter.
  '/problems/check-the-forecast': ['unknown'],
};
