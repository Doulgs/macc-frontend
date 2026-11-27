import { registerHooks } from 'node:module';
import { existsSync, statSync } from 'node:fs';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { resolve as resolvePath } from 'node:path';
const sourceRoot = fileURLToPath(new URL('../src/', import.meta.url));
registerHooks({
  resolve(specifier, context, nextResolve) {
    let location;
    if (specifier.startsWith('@/')) location = resolvePath(sourceRoot, specifier.slice(2));
    else if (specifier.startsWith('.') && context.parentURL?.startsWith('file:'))
      location = fileURLToPath(new URL(specifier, context.parentURL));
    if (location?.startsWith(sourceRoot)) {
      for (const candidate of [
        location,
        `${location}.ts`,
        `${location}.tsx`,
        `${location}/index.ts`,
      ]) {
        if (existsSync(candidate) && statSync(candidate).isFile())
          return nextResolve(pathToFileURL(candidate).href, context);
      }
    }
    return nextResolve(specifier, context);
  },
});
