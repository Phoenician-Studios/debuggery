/** Lets the files of an example import `./Inbox`, which a bundler would find as `Inbox.tsx`. */
import { registerHooks } from 'node:module';

registerHooks({
  resolve(specifier, context, nextResolve) {
    const isPackage = context.parentURL?.includes('/node_modules/');
    const isFileOfExample = !isPackage && /^\.\.?\/[^.]+$/.test(specifier);
    return nextResolve(isFileOfExample ? `${specifier}.js` : specifier, context);
  },
});
