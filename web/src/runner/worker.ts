import { execute } from './execute.ts';
import type { Project } from './project.ts';
import { watchStrayErrors } from './strayErrors.ts';

const strayErrors = watchStrayErrors(self);

/** The Worker's side of `runProject`: one project in, a stream of events out. */
self.addEventListener('message', ({ data }: MessageEvent<Project>) => {
  void execute(data, { report: (event) => self.postMessage(event), strayErrors });
});
