// Compare fresh contexts in alternating order. See TESTING.md for the two servers.
const {chromium} = require('playwright');

(async () => {
	const browser = await chromium.launch({executablePath: process.env.CHROMIUM || '/usr/bin/chromium'});
	const urls = {
		baseline: 'http://localhost:8136/',
		branch: 'http://localhost:8135/',
		package: 'http://localhost:8135/build/paintx/index.html',
	};
	const samples = {baseline: [], branch: [], package: []};
	try {
		for (let i = -1; i < 10; i++) {
			const order = Object.keys(urls);
			if (i % 2) order.reverse();
			for (const key of order) {
				const context = await browser.newContext({viewport: {width: 1400, height: 900}});
				const page = await context.newPage();
				const start = Date.now();
				await page.goto(urls[key]);
				await page.waitForFunction(() => window.Layers && window.State
					&& Object.keys(Layers.Base_gui.modules || {}).length && !AppConfig.need_render);
				if (i >= 0) samples[key].push(Date.now() - start);
				await context.close();
			}
		}
		console.log(JSON.stringify(samples));
	} finally {
		await browser.close();
	}
})();
