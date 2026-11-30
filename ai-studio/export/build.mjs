// Wraps one student app (a single HTML file) as a Windows app or an Android app.
// Runs on GitHub Actions (see .github/workflows/ai-studio-export.yml).
//   node build.mjs windows|android <app.html> "<App name>" <job-id> <out-dir>
// Prints the path of the finished file on the last line.
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync, readdirSync, rmSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [platform, htmlPath, rawName, rawJob, outDir] = process.argv.slice(2);
if (!['windows', 'android'].includes(platform) || !htmlPath || !outDir) {
  console.error('usage: node build.mjs windows|android app.html "Name" job-id out-dir');
  process.exit(2);
}
const name = String(rawName || 'My App').replace(/[^\p{L}\p{N} .,'!?&()-]+/gu, '').trim().slice(0, 40) || 'My App';
const job = String(rawJob || 'test').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || 'test';
const fileBase = name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'MyApp';
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } });

// Phones need a viewport tag; add one if the student's app doesn't have it.
let html = readFileSync(htmlPath, 'utf8');
if (!/<meta[^>]+name=["']?viewport/i.test(html)) {
  html = /<head[^>]*>/i.test(html)
    ? html.replace(/<head[^>]*>/i, m => m + '<meta name="viewport" content="width=device-width, initial-scale=1">')
    : '<meta name="viewport" content="width=device-width, initial-scale=1">' + html;
}

const work = resolve('export-work');
rmSync(work, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

if (platform === 'windows') {
  // Neutralino: a ~2 MB app shell that shows the page in Windows' built-in WebView2.
  mkdirSync(join(work, 'resources'), { recursive: true });
  mkdirSync(join(work, 'extensions'), { recursive: true });
  writeFileSync(join(work, 'resources', 'index.html'), html);
  copyFileSync(join(here, 'icon.png'), join(work, 'resources', 'icon.png'));
  writeFileSync(join(work, 'neutralino.config.json'), JSON.stringify({
    applicationId: `org.aistudio.app${job}`,
    version: '1.0.0',
    defaultMode: 'window',
    documentRoot: '/resources/',
    url: '/',
    enableServer: true,
    enableNativeAPI: false,
    tokenSecurity: 'one-time',
    modes: { window: { title: name, width: 1100, height: 760, minWidth: 360, minHeight: 300, icon: '/resources/icon.png', center: true } },
    cli: { binaryName: 'app', resourcesPath: '/resources/', extensionsPath: '/extensions/' },
  }, null, 2));
  run('npx --yes @neutralinojs/neu@11.8.0 update --latest', work);
  run('npx --yes @neutralinojs/neu@11.8.0 build --release --embed-resources', work);
  const dist = join(work, 'dist', 'app');
  const exe = readdirSync(dist).find(f => /win_x64\.exe$/.test(f));
  if (!exe) throw new Error('No Windows exe was made. Files: ' + readdirSync(dist).join(', '));
  const out = join(outDir, `${fileBase}.exe`);
  copyFileSync(join(dist, exe), out);
  console.log(out);
} else {
  // Capacitor: a standard Android app whose only screen is the student's page.
  mkdirSync(join(work, 'www'), { recursive: true });
  mkdirSync(join(work, 'assets'), { recursive: true });
  writeFileSync(join(work, 'www', 'index.html'), html);
  copyFileSync(join(here, 'icon-only.png'), join(work, 'assets', 'icon-only.png'));
  writeFileSync(join(work, 'package.json'), JSON.stringify({
    name: 'ai-studio-app', private: true,
    dependencies: { '@capacitor/android': '7.6.11', '@capacitor/core': '7.6.11' },
    devDependencies: { '@capacitor/cli': '7.6.11' },
  }, null, 2));
  writeFileSync(join(work, 'capacitor.config.json'), JSON.stringify({
    appId: `org.aistudio.app${job}`, appName: name, webDir: 'www',
  }, null, 2));
  run('npm install --no-audit --no-fund', work);
  run('npx cap add android', work);
  run("npx --yes @capacitor/assets@4.0.0 generate --android --iconBackgroundColor '#141B3C' --splashBackgroundColor '#141B3C'", work);
  run('npx cap sync android', work);
  run('chmod +x gradlew && ./gradlew assembleDebug --no-daemon -q', join(work, 'android'));
  const apk = join(work, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
  if (!existsSync(apk)) throw new Error('No APK was made.');
  const out = join(outDir, `${fileBase}.apk`);
  copyFileSync(apk, out);
  console.log(out);
}
