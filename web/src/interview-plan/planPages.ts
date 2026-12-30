import type { ItemId } from '../catalog/itemId.ts';
import { questionId } from '../catalog/practiceQuestion.ts';
import { questions } from '../catalog/questions.ts';
import { findPage, type StudyPage } from '../study-pages/studyPages.ts';

/** A page in a plan, with the question at its end. Not every page has one. */
export interface PlanPage extends StudyPage {
  questionId?: string;
}

const questionIds: ReadonlySet<string> = new Set(questions.map(questionId));

export function findPlanPage(id: ItemId): PlanPage | undefined {
  const page = findPage(id);
  const question = id.replace(':', '/');
  return page && questionIds.has(question) ? { ...page, questionId: question } : page;
}
