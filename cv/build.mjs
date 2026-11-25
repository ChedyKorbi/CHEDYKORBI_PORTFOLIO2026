// Prints every cv/*.html to a PDF next to it with the local Chrome (or Edge), then copies the PDFs to the
// site root, where the portfolio's "Download CV" buttons point. Usage: node cv/build.mjs
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, copyFileSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const browsers = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
];
const browser = browsers.find(existsSync);
if (!browser) throw new Error('No Chrome or Edge found');

for (const f of readdirSync(here).filter(f => f.endsWith('.html'))) {
  const pdf = join(here, f.replace(/\.html$/, '.pdf'));
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--no-pdf-header-footer', '--virtual-time-budget=8000',
    `--print-to-pdf=${pdf}`, pathToFileURL(join(here, f)).href], { stdio: 'ignore' });
  copyFileSync(pdf, resolve(here, '..', f.replace(/\.html$/, '.pdf')));
  console.log('built', pdf);
}
