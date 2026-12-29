# ng-mocks examples and guides

This repository is a runnable consumer of the published
[`ng-mocks`](https://www.npmjs.com/package/ng-mocks) package. It is the
smallest playground used to verify that ng-mocks works in a real Angular
workspace, locally and in browser-based development environments.

Edit [`src/test.spec.ts`](src/test.spec.ts) to try an example. Documentation
for the library is on [ng-mocks.sudo.eu](https://ng-mocks.sudo.eu/).

## Repository branches and upstream sources

- `master` is the small public playground. It runs only `src/test.spec.ts`.
- `tests` merges `master` and also contains copies of the upstream ng-mocks
  `examples/` tree. `src/e2e.ts` imports the default spec and all examples.
- ng-mocks is consumed from npm at the exact version in `package.json`. It is
  not a submodule, workspace package, or runtime link to the ng-mocks repo.
- When `tests` is refreshed, its copied sources come from the ng-mocks GitHub
  tag that matches the pinned npm version. The branch-specific sync workflow
  is documented in `.agents/ng-mocks-sync-tests/SKILL.md`.

This arrangement keeps the public sandbox small while letting the `tests`
branch exercise the same examples and specs against the published package.

## Test environment

The playground uses Jasmine 6.3 and Angular's zoneless TestBed. The
browser preview and headless tests load Jasmine as a classic script
before running the same Angular entry point.
Angular compiles templates at runtime because some examples supply
declarations and imports in the test setup. Use native promises and
`async`/`await` for asynchronous tests. The Zone.js helpers `fakeAsync`
and `waitForAsync` are unavailable in this setup.

Angular 22 requires TypeScript 6.0.x. Keep optional dependencies
enabled for the Angular build tools.

## Run locally

Docker and Docker Compose are the only required local runtime dependencies.

```sh
sh ./compose.sh
sh ./test.sh
```

`compose.sh` installs the locked dependencies and Puppeteer's Chrome binary
inside the `core` environment. Its named cache volume keeps that browser
available to later test runs. `test.sh` builds the playground with
`ng build` and runs the generated polyfills and main bundle once in
headless Chrome with Karma.

Angular CLI 22.3 selects Jasmine 6.3 for Karma projects. Its Karma
builder loads Jasmine as an ES module, which Jasmine does not support.
Running Karma directly keeps Jasmine in its standard script format.
The npm override makes `karma-jasmine` use the same Jasmine version
as the preview instead of its bundled 4.x dependency.

`install-browser.sh`, used by both `compose.sh` and CircleCI, derives the
headless-shell revision and expected executable path from the pinned
Puppeteer package. It downloads the matching official Chrome for Testing
archive only when the executable is missing and verifies it before tests.

Formatting and type checks use the same environment as the repository hook:

```sh
docker compose run --rm core npm run prettier:check
docker compose run --rm core npm run ts:check
```

## Run remotely

[Open in CodeSandbox](https://codesandbox.io/p/sandbox/github/help-me-mom/ng-mocks-sandbox/tree/master/?file=/src/test.spec.ts)
or
[open in StackBlitz](https://stackblitz.com/github/help-me-mom/ng-mocks-sandbox?file=src/test.spec.ts).

The preview shows the Jasmine results and reloads the page after each
edit. Each run starts with a fresh TestBed and Jasmine environment.
The `stackblitz` and `codesandbox` configurations in `angular.json` each
allow only their own preview domains in addition to the local hosts
Angular accepts by default. Plain `npm start` keeps the local defaults.

- CodeSandbox uses `.devcontainer/devcontainer.json` and
  `.codesandbox/tasks.json` on port 4200.
- StackBlitz uses `.stackblitzrc` on port 80.
- Both use the preview browser and skip the Puppeteer download.

## Continuous integration

CircleCI installs the lockfile, checks formatting and TypeScript, validates
commit messages, and runs the Chrome suite. `npm run test:ci` exports
one JUnit result per spec to `test-reports/specs-junit.xml`. GitHub
Actions runs CodeQL.
