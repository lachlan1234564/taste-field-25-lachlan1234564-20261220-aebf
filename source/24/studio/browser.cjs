// Development helper for drawing the original stills and running the local checks.
// Pass NODE_PATH with a Playwright installation and set CHROME_PATH if needed.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const modules = [process.cwd(), path.join(os.homedir(), '.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules'), path.join(os.homedir(), '.local/node/lib/node_modules/openclaw/node_modules')];
const { chromium } = require(require.resolve('playwright-core', { paths: modules }));
module.exports = function launch() {
  const executablePath = process.env.CHROME_PATH;
  return chromium.launch({ headless: true, ...(executablePath ? {executablePath} : fs.existsSync('/Applications/Google Chrome.app') ? {channel: 'chrome'} : {}),
    args: ['--disable-background-networking', '--disable-component-update', '--no-first-run'] });
};
