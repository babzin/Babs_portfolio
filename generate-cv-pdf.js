'use strict';

const { spawn } = require('node:child_process');
const path = require('node:path');
const puppeteer = require('puppeteer-core');

const PORT = Number(process.env.PORT || 4173);
const BASE_URL = `http://127.0.0.1:${PORT}`;
const OUTPUT = path.join(__dirname, 'Ahmed_Baba_Ahmed_CV.pdf');
const chromePath = process.env.CHROME_PATH;

if (!chromePath) {
  throw new Error('CHROME_PATH must point to the installed Chrome executable.');
}

async function waitForServer(server) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (server.exitCode !== null) {
      throw new Error(`Static server exited with code ${server.exitCode}.`);
    }
    try {
      const response = await fetch(`${BASE_URL}/cv.html`);
      if (response.ok) return;
    } catch {
      // The server is still starting.
    }
    await new Promise(resolve => setTimeout(resolve, 300));
  }
  throw new Error('Timed out waiting for the local portfolio server.');
}

async function main() {
  const server = spawn(process.execPath, ['server.js'], {
    cwd: __dirname,
    env: { ...process.env, HOST: '127.0.0.1', PORT: String(PORT) },
    stdio: 'inherit'
  });

  let browser;
  try {
    await waitForServer(server);
    browser = await puppeteer.launch({
      executablePath: chromePath,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    const page = await browser.newPage();
    await page.setViewport({ width: 1200, height: 1600, deviceScaleFactor: 1 });
    await page.goto(`${BASE_URL}/cv.html`, { waitUntil: 'networkidle0', timeout: 60000 });
    await page.emulateMediaType('print');
    await page.evaluate(async () => {
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      await Promise.all(Array.from(document.images, image => {
        if (image.complete) return Promise.resolve();
        return new Promise(resolve => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
        });
      }));
    });

    await page.pdf({
      path: OUTPUT,
      format: 'A4',
      printBackground: true,
      preferCSSPageSize: true,
      displayHeaderFooter: false,
      margin: { top: '10mm', right: '14mm', bottom: '10mm', left: '14mm' }
    });

    const pdfResponse = await fetch(`${BASE_URL}/Ahmed_Baba_Ahmed_CV.pdf`);
    if (pdfResponse.ok) {
      throw new Error('PDF generation output unexpectedly became available through the static server before it was written.');
    }
    const fs = require('node:fs');
    const stat = fs.statSync(OUTPUT);
    if (stat.size < 5000) throw new Error(`Generated PDF is unexpectedly small (${stat.size} bytes).`);
    const signature = fs.readFileSync(OUTPUT).subarray(0, 5).toString('ascii');
    if (signature !== '%PDF-') throw new Error('Generated file does not have a valid PDF signature.');
    process.stdout.write(`Generated ${OUTPUT} (${stat.size} bytes).\n`);
  } finally {
    if (browser) await browser.close();
    server.kill('SIGTERM');
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
