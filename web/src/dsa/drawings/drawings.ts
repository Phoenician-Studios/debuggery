import type { Walkthrough } from '../../steps/scene.ts';
import { binarySearch } from './binarySearch.ts';
import { dynamicArray } from './dynamicArray.ts';
import { hashMap } from './hashMap.ts';
import { heap } from './heap.ts';
import { linkedList } from './linkedList.ts';
import { searchTree } from './searchTree.ts';

/** The walkthrough on each topic's page, by the topic's id. */
export const drawings: Readonly<Record<string, Walkthrough>> = {
  'dynamic-array': dynamicArray,
  'linked-list': linkedList,
  'hash-map': hashMap,
  'binary-search-tree': searchTree,
  heap,
  'binary-search': binarySearch,
};
