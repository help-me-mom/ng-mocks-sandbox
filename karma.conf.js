const path = require('node:path');
const puppeteer = require('puppeteer');

module.exports = async config => {
  process.env.CHROME_BIN = await puppeteer.executablePath({ headless: 'shell' });

  config.set({
    frameworks: ['jasmine'],
    files: [
      { pattern: 'dist/ng-mocks-sandbox/browser/polyfills.js', type: 'module' },
      { pattern: 'dist/ng-mocks-sandbox/browser/main.js', type: 'module' },
    ],
    plugins: ['karma-jasmine', 'karma-chrome-launcher', 'karma-junit-reporter'],
    browsers: ['ChromeCi'],
    customLaunchers: {
      ChromeCi: {
        base: 'ChromeHeadless',
        flags: process.getuid?.() === 0 ? ['--no-sandbox', '--disable-dev-shm-usage'] : [],
      },
    },
    reporters: ['dots'],
    junitReporter: {
      outputDir: path.join(__dirname, 'test-reports'),
      outputFile: 'specs-junit.xml',
      useBrowserName: false,
    },
  });
};
