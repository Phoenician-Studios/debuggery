export const topicKinds = ['cost', 'structure', 'algorithm'] as const;

export type TopicKind = (typeof topicKinds)[number];

export type SubjectId = 'big-o' | 'dsa';

/** Topics that share a card on the Learn page and a list of their own. */
export interface TopicSubject {
  id: SubjectId;
  title: string;
  about: string;
  /** The kinds of topic it holds, in the order the list shows them. */
  groups: readonly { kind: TopicKind; title: string }[];
}

const bigO: TopicSubject = {
  id: 'big-o',
  title: 'Big O',
  about:
    'How to work out what code costs in time and memory, and how to compare two ways of doing something.',
  groups: [{ kind: 'cost', title: 'Read them in order' }],
};

const dataStructures: TopicSubject = {
  id: 'dsa',
  title: 'Data structures and algorithms',
  about:
    'How each one works, how to write it yourself in more than one way, and what your language already gives you.',
  groups: [
    { kind: 'structure', title: 'Data structures' },
    { kind: 'algorithm', title: 'Algorithms' },
  ],
};

export const subjects: Readonly<Record<SubjectId, TopicSubject>> = {
  'big-o': bigO,
  dsa: dataStructures,
};

export function subjectOf(kind: TopicKind): TopicSubject {
  return kind === 'cost' ? bigO : dataStructures;
}
