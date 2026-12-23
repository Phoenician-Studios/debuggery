import type { Walkthrough } from '../../steps/scene.ts';
import { backtracking } from './backtracking.ts';
import { binarySearch } from './binarySearch.ts';
import { dynamicArray } from './dynamicArray.ts';
import { dynamicProgramming } from './dynamicProgramming.ts';
import { graph } from './graph.ts';
import { graphSearch } from './graphSearch.ts';
import { hashMap } from './hashMap.ts';
import { heap } from './heap.ts';
import { linkedList } from './linkedList.ts';
import { queue } from './queue.ts';
import { searchTree } from './searchTree.ts';
import { shortestPath } from './shortestPath.ts';
import { sorting } from './sorting.ts';
import { stack } from './stack.ts';
import { trie } from './trie.ts';
import { unionFind } from './unionFind.ts';

/** The walkthrough on each topic's page, by the topic's id. */
export const drawings: Readonly<Record<string, Walkthrough>> = {
  'dynamic-array': dynamicArray,
  'linked-list': linkedList,
  stack,
  queue,
  'hash-map': hashMap,
  'binary-search-tree': searchTree,
  heap,
  trie,
  graph,
  'union-find': unionFind,
  'binary-search': binarySearch,
  sorting,
  'graph-search': graphSearch,
  'shortest-path': shortestPath,
  backtracking,
  'dynamic-programming': dynamicProgramming,
};
