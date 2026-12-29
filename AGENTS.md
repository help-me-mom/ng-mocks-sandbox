# Repository instructions for AI agents

## Purpose and branch model

This is a consumer-side Angular playground for the published `ng-mocks`
package. Do not treat it as the ng-mocks library source tree.

- `master`: minimal public playground; `src/e2e.ts` imports only
  `src/test.spec.ts`.
- `tests`: merges `master` and copies only upstream `examples/`. The generated
  `src/e2e.ts` imports `src/test.spec.ts` first, then all example specs.
  Keep the library's `tests/` tree out of the sandbox.
- There is no submodule, workspace dependency, symlink, or automatic runtime
  inheritance from `help-me-mom/ng-mocks`.
- The exact `ng-mocks` dependency in `package.json` is the source of truth.
  On `tests`, copied sources must come from the matching upstream `v<version>`
  tag.

Read `README.md`, `package.json`, `angular.json`, `karma.conf.js`, `compose.yml`,
and the remote-environment files before changing runtime behavior.

## Commands and validation

Run repository npm, npx, Node, formatting, and test commands through the
`core` service. Do not run them directly on the host.

```sh
docker compose run --rm core npm ...
docker compose run --rm core npx ...
docker compose run --rm core node ...
```

Use the checked-in wrappers for a clean local setup and full local test:

```sh
sh ./compose.sh
sh ./test.sh
```

`compose.sh` and CircleCI both call `install-browser.sh`. Keep them in sync.
The installer reads Puppeteer's headless executable path and checks that
the browser is ready before the test run. Keep optional dependencies enabled
for the Angular build toolchain.

Before committing, run at least:

```sh
docker compose run --rm core npm run prettier:check
docker compose run --rm core npm run ts:check
sh ./test.sh
```

The pre-commit hook runs Prettier in write mode and TypeScript through the
same service. Inspect its changes before committing. CircleCI also validates
the commit message with commitlint.

## Browser tests

- Local and CI tests run Karma on the Angular build output in Puppeteer's
  Chrome. CircleCI calls `npm run test:ci` to collect JUnit results.
- CodeSandbox and StackBlitz serve the Angular application in the preview
  browser with live reload. Keep ports 4200 and 80 respectively.
- Load Jasmine's browser scripts in order before importing specs. Angular
  uses zoneless TestBed with JIT compilation. Use native async tests.

## Dependency upgrades

- Keep Angular framework packages and `@angular/compiler-cli` on one exact
  framework version.
- Keep Angular CLI/build packages on one exact CLI version.
- Check Angular's official Node and TypeScript compatibility ranges before a
  major upgrade.
- Verify the selected ng-mocks release explicitly supports that Angular
  major, and pin the published release rather than a repository checkout.
- Keep the npm dependency and engine versions aligned.
- Check Angular CLI's Jasmine and type versions when upgrading. Keep the
  `karma-jasmine` override so the adapter uses the preview's Jasmine version.
  Confirm with `npm ls jasmine-core karma-jasmine` in the core service.
- Use Jasmine's public browser APIs and check both preview and CI results.
- Regenerate `package-lock.json` through `core`; do not hand-edit it.
- Run Angular migrations when a major upgrade defines required workspace
  migrations. Verify that both preview environments still reload after edits.

## Syncing the `tests` branch

Use `.agents/ng-mocks-sync-tests/SKILL.md` only when updating `tests` from the
matching upstream ng-mocks tag or cleaning the resulting compatibility diff.
Do not run that import workflow on `master`.

For synced specs, preserve upstream behavior and make only confirmed
sandbox-specific compatibility edits. Prefer Jasmine runtime paths; keep Jest
alternatives only as useful adjacent comments. Preserve assertion semantics,
decorator metadata braces, and the structure of async throw tests.

## Change discipline

- Use diff-driven edits and avoid unrelated dependency or source cleanup.
- Never commit generated test reports, Angular caches, `node_modules`, browser
  caches, or credentials.
- Follow the repository's conventional commit history. Major Angular support
  commits use the form `chore(a<major>): angular <major> support`.
