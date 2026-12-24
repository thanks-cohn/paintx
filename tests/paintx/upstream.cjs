// Usage: CHROMIUM=/usr/bin/chromium npx playwright test -c tests/paintx/upstream.cjs
const path = require('node:path');
const root = path.resolve(__dirname, '../..');
const bench = process.env.BENCH === '1';
const config = require(path.join(root, bench ? 'playwright.bench.config.js' : 'playwright.config.js'));
config.testDir = path.resolve(root, config.testDir);
config.outputDir = path.resolve(root, config.outputDir);
config.webServer.cwd = root;
if (bench && process.env.BENCH_PREBUILT) {
	config.webServer.command = 'node tests/bench/server.js tests/bench/.build ' + (process.env.BENCH_PORT || 8124);
}
if (process.env.CHROMIUM) {
	config.use.channel = undefined;
	config.use.launchOptions = { executablePath: process.env.CHROMIUM };
}
module.exports = config;
