import { tags } from '@lezer/highlight';

/** Which class each kind of word gets. The colors are in styles.css. */
export const syntaxClasses = [
  { tag: [tags.keyword, tags.modifier], class: 'syntax-keyword' },
  { tag: [tags.string, tags.regexp, tags.special(tags.string)], class: 'syntax-string' },
  { tag: [tags.number, tags.bool, tags.null], class: 'syntax-value' },
  { tag: tags.comment, class: 'syntax-comment' },
  { tag: [tags.typeName, tags.className, tags.tagName], class: 'syntax-type' },
  { tag: [tags.annotation, tags.meta, tags.attributeName], class: 'syntax-annotation' },
  {
    tag: [tags.function(tags.variableName), tags.function(tags.propertyName)],
    class: 'syntax-function',
  },
  { tag: [tags.operator, tags.punctuation], class: 'syntax-punctuation' },
];
