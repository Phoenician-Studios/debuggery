import { routeAt } from './addresses/route.ts';
import type { BuiltPage } from './page-loading/builtPage.ts';
import { suggester } from './suggestions/suggester.ts';

/** Gets a page ready to draw at once, for the build to write and for the browser to take over. */
export async function openBuiltPage(address: string): Promise<BuiltPage> {
  const route = routeAt(address);
  switch (route.screen) {
    case 'lesson': {
      const { openBuiltLesson } = await import('./lessons/openBuiltLesson.tsx');
      return openBuiltLesson(route.lessonId, suggester.load);
    }
    case 'topic': {
      const { openBuiltTopic } = await import('./dsa/openBuiltTopic.tsx');
      return openBuiltTopic(route.topicId, suggester.load);
    }
    case 'path': {
      const { openBuiltPath } = await import('./paths/openBuiltPath.tsx');
      return openBuiltPath(route.pathId);
    }
    case 'incident': {
      const { openBuiltIncident } = await import('./incidents/openBuiltIncident.tsx');
      return openBuiltIncident(route.incidentId);
    }
    case 'review': {
      const { openBuiltReview } = await import('./reviews/openBuiltReview.tsx');
      return openBuiltReview(route.reviewId);
    }
    case 'blueprint': {
      const { openBuiltBlueprint } = await import('./blueprints/openBuiltBlueprint.tsx');
      return openBuiltBlueprint(route.blueprintId);
    }
    case 'problem': {
      const { openBuiltProblem } = await import('./problems/openBuiltProblem.tsx');
      return openBuiltProblem(route.problemId);
    }
    default:
      throw new Error(`The build writes no page for ${address}`);
  }
}
