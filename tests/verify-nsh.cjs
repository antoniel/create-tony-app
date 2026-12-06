const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const { once } = require('node:events');
const { mkdtemp, readFile, rm, writeFile } = require('node:fs/promises');
const { createServer } = require('node:net');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { chromium } = require('./ui-sdk/node_modules/playwright');
const { generateProject } = require('../dist/command/create');

// The source edit below belongs only to this generated fixture.
async function verify() {
  const root = await mkdtemp(path.join(tmpdir(), 'tony-nsh-browser-'));
  let server;
  let browser;
  try {
    await generateProject(root, { projectName: 'studio-verification', features: ['web'], webRuntime: 'nsh' });
    const web = path.join(root, 'apps/web');
    const probe = createServer();
    probe.listen(0, '127.0.0.1');
    await once(probe, 'listening');
    const port = probe.address().port;
    await new Promise(resolve => probe.close(resolve));
    const origin = 'http://127.0.0.1:' + port;
    server = spawn('nsh', ['run', '--target', 'web', '--port', String(port)], {
      cwd: web, stdio: ['ignore', 'pipe', 'pipe'],
    });
    await Promise.race([
      new Promise(resolve => {
        for (const stream of [server.stdout, server.stderr]) {
          stream.on('data', chunk => { process.stdout.write(chunk); if (chunk.toString().includes(origin)) resolve(); });
        }
      }),
      once(server, 'exit').then(([code]) => { throw new Error('NSH exited during startup: ' + code); }),
      new Promise((_, reject) => setTimeout(() => reject(new Error('NSH startup timed out')), 30000).unref()),
    ]);
    browser = await chromium.launch();
    const page = await browser.newPage({ viewport: { width: 1450, height: 850 } });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const backup = { version: 1, seed: '#446688', accent: '#bb4433', font: 'Georgia', appearance: { button: { radius: 13 } }, positions: {}, hidden: [] };
    await page.addInitScript(draft => localStorage.setItem('tony.design-studio.v1', JSON.stringify(draft)), backup);
    await page.goto(origin);
    const downloading = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Export design' }).click();
    const download = await downloading;
    assert.deepEqual(JSON.parse(await readFile(await download.path(), 'utf8')), { ...backup, fontSize: 15 });

    await page.getByText('Gallery', { exact: true }).click();
    await page.getByRole('link', { name: 'Button', exact: true }).click();
    await page.waitForURL('**/#/components/button');
    await page.getByText('Run (0)', { exact: true }).click();
    await page.getByText('Run (1)', { exact: true }).waitFor();
    const documentRoot = await page.evaluateHandle(() => document.documentElement);
    const file = path.join(web, 'catalog/button.tsx');
    const original = await readFile(file, 'utf8');
    const updated = original.replace('Run (', 'Updated (');
    assert.notEqual(updated, original);
    await writeFile(file, updated);
    await page.getByText(/^Updated \(/).waitFor();
    assert.ok(await documentRoot.evaluate(root => root === document.documentElement));
    await page.goBack();
    await page.waitForURL('**/#/components');
    await page.getByRole('link', { name: 'Button', exact: true }).waitFor();
    await page.getByRole('link', { name: 'Combobox', exact: true }).click();
    const input = page.locator('input');
    await input.fill('vu');
    await page.getByText('Vue', { exact: true }).waitFor();
    await input.press('ArrowDown');
    await input.press('Enter');
    assert.equal(await input.inputValue(), 'Vue');
    await page.getByText('All components', { exact: true }).click();
    await page.getByRole('link', { name: 'Slider', exact: true }).click();
    await page.getByLabel('Volume').press('ArrowRight');
    await page.getByText('46', { exact: true }).waitFor();
    await page.getByText('All components', { exact: true }).click();
    await page.getByRole('link', { name: 'Tabs', exact: true }).click();
    await page.getByRole('tab', { name: 'Overview' }).press('ArrowRight');
    await page.getByText('Latest updates appear here.').waitFor();
    assert.deepEqual(errors, []);
    console.log('NSH web draft migration, export, navigation and hot reload passed.');
  } finally {
    await browser?.close();
    if (server?.pid && server.exitCode === null && server.signalCode === null) {
      const stopped = once(server, 'exit');
      server.kill('SIGTERM');
      await stopped;
    }
    await rm(root, { recursive: true, force: true });
  }
}
verify().catch(error => { console.error(error); process.exitCode = 1; });
