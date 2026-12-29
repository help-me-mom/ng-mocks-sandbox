import assert from 'node:assert/strict';
import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { test } from 'node:test';
import puppeteer from 'puppeteer';

const output = new URL('./dist/ng-mocks-sandbox/browser/', import.meta.url);
const types = { html: 'text/html', js: 'text/javascript', css: 'text/css' };

test('Jasmine in Chrome', { timeout: 120_000 }, async t => {
  const server = createServer(async (req, res) => {
    const path = new URL(req.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    const match = /^[\w.-]+\.(html|js|css)$/.exec(file);
    const body = match && (await readFile(new URL(file, output)).catch(() => null));
    if (!body) {
      res.writeHead(404).end();
      return;
    }
    res.writeHead(200, { 'Content-Type': types[match[1]] }).end(body);
  });
  server.listen(0, '127.0.0.1');
  t.after(() => server.close());
  await once(server, 'listening');

  const browser = await puppeteer.launch({
    headless: 'shell',
    args: process.getuid?.() === 0 ? ['--no-sandbox', '--disable-dev-shm-usage'] : [],
  });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const done = Promise.withResolvers();
  page.on('pageerror', done.reject);
  page.on('error', done.reject);
  await page.exposeFunction('reportJasmine', done.resolve);
  await page.evaluateOnNewDocument(() => {
    // Jasmine's browser boot script executes the suite on window.load.
    document.addEventListener('DOMContentLoaded', () => {
      const specs = [];
      const failures = result =>
        result.failedExpectations.map(error => [error.message, error.stack].filter(Boolean).join('\n')).join('\n');
      jasmine.getEnv().addReporter({
        specDone(result) {
          specs.push({ name: result.fullName, status: result.status, error: failures(result) });
        },
        suiteDone(result) {
          if (result.failedExpectations.length) {
            specs.push({ name: result.fullName, status: 'failed', error: failures(result) });
          }
        },
        jasmineDone(result) {
          return window.reportJasmine({
            specs,
            status: result.overallStatus,
            error: failures(result) || result.incompleteReason,
          });
        },
      });
    });
  });

  const [result] = await Promise.all([done.promise, page.goto(`http://127.0.0.1:${server.address().port}/`)]);
  await page.close();
  for (const spec of result.specs) {
    const skip = ['pending', 'excluded', 'notApplicable'].includes(spec.status);
    await t.test(spec.name, { skip }, () => {
      if (spec.status !== 'passed') {
        assert.fail(spec.error || spec.status);
      }
    });
  }
  if (result.specs.some(spec => spec.status === 'failed')) {
    return; // Failed subtests already fail the parent.
  }
  assert.equal(result.status, 'passed', result.error || 'Jasmine did not pass');
  assert.ok(
    result.specs.some(spec => spec.status === 'passed'),
    'No Jasmine specs ran',
  );
});
