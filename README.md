# ng-mocks examples and guides

Live examples to play with [`ng-mocks`](https://www.npmjs.com/package/ng-mocks)
on [CodeSandbox](https://codesandbox.io/p/sandbox/github/help-me-mom/ng-mocks-sandbox/tree/master/?file=/src/test.spec.ts)
or
on [StackBlitz](https://stackblitz.com/github/help-me-mom/ng-mocks-sandbox?file=src/test.spec.ts).

Documentation is on [ng-mocks.sudo.eu](https://ng-mocks.sudo.eu/).

## Running the examples

`src/e2e.ts` imports the default spec and the upstream examples.
Run `sh ./compose.sh` followed by `sh ./test.sh` for a single run in
headless Chrome using Docker Compose.

The playground runs Jasmine 7 in the browser with Angular's zoneless
TestBed. Jasmine loads as classic scripts before the spec imports.
Angular compiles templates at runtime because some examples supply
declarations and imports in the test setup. Use native promises and
`async`/`await` for asynchronous tests. The Zone.js helpers `fakeAsync`
and `waitForAsync` are unavailable in this setup.

The Angular compiler currently requires TypeScript 6.0.x. The
`packageManager` field pins the npm CLI used to install dependencies
in CI. Keep optional dependencies enabled for the build tools.

Both services run `ng serve` through `npm start`. The preview shows the
Jasmine results and reruns the specs on file changes. Full page reloads
give each run a fresh TestBed and Jasmine environment.

- CodeSandbox uses `.devcontainer/devcontainer.json` and
  `.codesandbox/tasks.json` on port 4200.
- StackBlitz uses `.stackblitzrc` on port 80.
- Both use the preview browser and skip the Puppeteer download.
