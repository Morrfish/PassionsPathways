// Mr. Morris's Game Studio: turns one game (a single playable .html page) into an app.
// Runs on GitHub Actions (.github/workflows/game-studio-export.yml). Separate from AI Studio's export.
//   node build.mjs <kind> <game.html> <icon-1024.png> <icon-256.png> "<Game name>" <job-id> <out-dir> [fullscreen]
//   kind: android | windows-setup | windows-portable | desktop-zip
// Prints the path of the finished file on the last line.
import { execSync } from 'node:child_process';
import { mkdirSync, writeFileSync, readFileSync, copyFileSync, existsSync, readdirSync, rmSync, chmodSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const [kind, htmlPath, icon1024, icon256, rawName, rawJob, outDirArg, fullArg] = process.argv.slice(2);
const KINDS = ['android', 'windows-setup', 'windows-portable', 'desktop-zip'];
if (!KINDS.includes(kind) || !htmlPath || !outDirArg) {
  console.error('usage: node build.mjs ' + KINDS.join('|') + ' game.html icon1024.png icon256.png "Name" job-id out-dir [fullscreen]');
  process.exit(2);
}
const name = String(rawName || 'My Game').replace(/[^\p{L}\p{N} .,'!?&()-]+/gu, '').trim().slice(0, 40) || 'My Game';
const job = String(rawJob || 'test').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 20) || 'test';
const fileBase = name.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'MyGame';
const fullscreen = fullArg === 'fullscreen';
const outDir = resolve(outDirArg);
const run = (cmd, cwd) => execSync(cmd, { cwd, stdio: 'inherit', env: { ...process.env, CI: 'true' } });
const appId = `org.mrmorris.games.g${job}`;

const html = readFileSync(htmlPath, 'utf8');
if (!/GS_ENGINE/.test(html)) throw new Error('That does not look like a Game Studio game.');
const work = resolve('export-work');
rmSync(work, { recursive: true, force: true });
mkdirSync(outDir, { recursive: true });

// An .ico file holding one 256 px PNG (Windows Vista and newer read these).
function makeIco(png) {
  const head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0); head.writeUInt16LE(1, 2); head.writeUInt16LE(1, 4);
  head.writeUInt8(0, 6); head.writeUInt8(0, 7); head.writeUInt8(0, 8); head.writeUInt8(0, 9);
  head.writeUInt16LE(1, 10); head.writeUInt16LE(32, 12); head.writeUInt32LE(png.length, 14); head.writeUInt32LE(22, 18);
  return Buffer.concat([head, png]);
}

// The same port every time, so the game's saves (kept per web address) are still there next time.
function portFor(id) { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return 20000 + (h % 30000); }

// Neutralino: a small app shell that shows the game in the computer's own web view
// (WebView2 on Windows, WebKit on Mac and Linux). One build makes every computer's version.
function neutralino() {
  mkdirSync(join(work, 'resources'), { recursive: true });
  mkdirSync(join(work, 'extensions'), { recursive: true });
  writeFileSync(join(work, 'resources', 'index.html'), html);
  copyFileSync(icon256, join(work, 'resources', 'icon.png'));
  writeFileSync(join(work, 'neutralino.config.json'), JSON.stringify({
    applicationId: appId,
    version: '1.0.0',
    defaultMode: 'window',
    port: portFor(appId),
    documentRoot: '/resources/',
    url: '/',
    enableServer: true,
    enableNativeAPI: false,
    tokenSecurity: 'one-time',
    modes: { window: { title: name, width: 1280, height: 760, minWidth: 480, minHeight: 300, icon: '/resources/icon.png', center: true, fullScreen: fullscreen, enableInspector: false } },
    cli: { binaryName: 'game', resourcesPath: '/resources/', extensionsPath: '/extensions/' },
  }, null, 2));
  run('npx --yes @neutralinojs/neu@11.8.0 update --latest', work);
  run('npx --yes @neutralinojs/neu@11.8.0 build --release --embed-resources', work);
  const dist = join(work, 'dist', 'game');
  const files = readdirSync(dist);
  const pick = re => { const f = files.find(x => re.test(x)); return f ? join(dist, f) : null; };
  return { win: pick(/win_x64\.exe$/), mac: pick(/mac_universal$/) || pick(/mac_x64$/), linux: pick(/linux_x64$/), files };
}

const readme = `${name}
Made with Mr. Morris's Game Studio.

HOW TO PLAY
  Windows: open the Windows folder and double-click "${fileBase}.exe".
    If Windows says "Windows protected your PC", choose More info, then Run anyway
    (the game is not signed by a company). It needs Microsoft Edge WebView2, which
    Windows 10 and 11 already have.
  Mac: open the Mac folder, right-click "${fileBase}", choose Open, then Open again.
  Linux: open a terminal in the Linux folder and run ./${fileBase}
    (it needs WebKitGTK: sudo apt install libwebkit2gtk-4.1-0).

PUTTING IT ON STEAM
  Steam needs a Steamworks partner account (steamworks.steampowered.com) and an app
  fee for each game. In Steamworks, make a depot for Windows, upload everything in the
  Windows folder, and set the launch option to ${fileBase}.exe. Add the Mac and Linux
  folders as their own depots if you want those too.
`;

if (kind === 'android') {
  // Capacitor: a standard Android app whose only screen is the game, sideways and full screen.
  mkdirSync(join(work, 'www'), { recursive: true });
  mkdirSync(join(work, 'assets'), { recursive: true });
  writeFileSync(join(work, 'www', 'index.html'), html);
  copyFileSync(icon1024, join(work, 'assets', 'icon-only.png'));
  writeFileSync(join(work, 'package.json'), JSON.stringify({
    name: 'game-studio-game', private: true,
    dependencies: { '@capacitor/android': '7.6.11', '@capacitor/core': '7.6.11' },
    devDependencies: { '@capacitor/cli': '7.6.11' },
  }, null, 2));
  writeFileSync(join(work, 'capacitor.config.json'), JSON.stringify({ appId, appName: name, webDir: 'www', android: { backgroundColor: '#0c0a20' } }, null, 2));
  run('npm install --no-audit --no-fund', work);
  run('npx cap add android', work);
  run("npx --yes @capacitor/assets@4.0.0 generate --android --iconBackgroundColor '#1a0f3d' --splashBackgroundColor '#0c0a20'", work);
  // Games are wide: lock the screen sideways and hide the phone's status bar.
  const manifest = join(work, 'android', 'app', 'src', 'main', 'AndroidManifest.xml');
  let m = readFileSync(manifest, 'utf8');
  m = m.replace(/<activity\b/, '<activity android:screenOrientation="sensorLandscape"');
  writeFileSync(manifest, m);
  const styles = join(work, 'android', 'app', 'src', 'main', 'res', 'values', 'styles.xml');
  if (existsSync(styles)) {
    let st = readFileSync(styles, 'utf8');
    st = st.replace(/(<style name="AppTheme.NoActionBar"[^>]*>)/, '$1\n        <item name="android:windowFullscreen">true</item>\n        <item name="android:windowLayoutInDisplayCutoutMode">shortEdges</item>');
    writeFileSync(styles, st);
  }
  run('npx cap sync android', work);
  run('chmod +x gradlew && ./gradlew assembleDebug --no-daemon -q', join(work, 'android'));
  const apk = join(work, 'android', 'app', 'build', 'outputs', 'apk', 'debug', 'app-debug.apk');
  if (!existsSync(apk)) throw new Error('No APK was made.');
  const out = join(outDir, `${fileBase}.apk`);
  copyFileSync(apk, out);
  console.log(out);
} else {
  const nb = neutralino();
  if (!nb.win) throw new Error('No Windows exe was made. Files: ' + nb.files.join(', '));
  if (kind === 'windows-portable') {
    // One .exe that runs from anywhere (a USB stick, the desktop), nothing to install.
    const out = join(outDir, `${fileBase}.exe`);
    copyFileSync(nb.win, out);
    console.log(out);
  } else if (kind === 'windows-setup') {
    // A normal Windows installer: Start menu and desktop shortcuts, and an uninstaller.
    // Installs for the current user only, so it does not need an administrator.
    const inst = join(work, 'installer');
    mkdirSync(inst, { recursive: true });
    copyFileSync(nb.win, join(inst, `${fileBase}.exe`));
    writeFileSync(join(inst, 'game.ico'), makeIco(readFileSync(icon256)));
    const q = s => s.replace(/"/g, "'");
    writeFileSync(join(inst, 'setup.nsi'), `Unicode true
!include "MUI2.nsh"
Name "${q(name)}"
OutFile "${fileBase}-Setup.exe"
InstallDir "$LOCALAPPDATA\\Programs\\${fileBase}"
RequestExecutionLevel user
SetCompressor /SOLID lzma
!define MUI_ICON "game.ico"
!define MUI_UNICON "game.ico"
!define MUI_FINISHPAGE_RUN "$INSTDIR\\${fileBase}.exe"
!define MUI_FINISHPAGE_RUN_TEXT "Play ${q(name)} now"
!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "English"
Section "Install"
  SetOutPath "$INSTDIR"
  File "${fileBase}.exe"
  File "game.ico"
  CreateShortcut "$SMPROGRAMS\\${q(name)}.lnk" "$INSTDIR\\${fileBase}.exe" "" "$INSTDIR\\game.ico"
  CreateShortcut "$DESKTOP\\${q(name)}.lnk" "$INSTDIR\\${fileBase}.exe" "" "$INSTDIR\\game.ico"
  WriteUninstaller "$INSTDIR\\Uninstall.exe"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}" "DisplayName" "${q(name)}"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}" "Publisher" "Mr. Morris's Game Studio"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}" "DisplayIcon" "$INSTDIR\\game.ico"
  WriteRegStr HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}" "UninstallString" "$INSTDIR\\Uninstall.exe"
  WriteRegDWORD HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}" "NoModify" 1
SectionEnd
Section "Uninstall"
  Delete "$SMPROGRAMS\\${q(name)}.lnk"
  Delete "$DESKTOP\\${q(name)}.lnk"
  Delete "$INSTDIR\\${fileBase}.exe"
  Delete "$INSTDIR\\game.ico"
  Delete "$INSTDIR\\Uninstall.exe"
  RMDir /r "$INSTDIR\\.storage"
  RMDir "$INSTDIR"
  DeleteRegKey HKCU "Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\${appId}"
SectionEnd
`);
    run('makensis -V2 setup.nsi', inst);
    const made = join(inst, `${fileBase}-Setup.exe`);
    if (!existsSync(made)) throw new Error('No installer was made.');
    const out = join(outDir, `${fileBase}-Setup.exe`);
    copyFileSync(made, out);
    console.log(out);
  } else {
    // A zip with the game for Windows, Mac and Linux (ready to upload to Steam).
    const pack = join(work, 'pack', fileBase);
    for (const [dir, src, file] of [['Windows', nb.win, `${fileBase}.exe`], ['Mac', nb.mac, fileBase], ['Linux', nb.linux, fileBase]]) {
      if (!src) continue;
      mkdirSync(join(pack, dir), { recursive: true });
      copyFileSync(src, join(pack, dir, file));
      if (dir !== 'Windows') chmodSync(join(pack, dir, file), 0o755);
    }
    copyFileSync(icon256, join(pack, 'icon.png'));
    writeFileSync(join(pack, 'README.txt'), readme.replace(/\n/g, '\r\n'));
    const out = join(outDir, `${fileBase}.zip`);
    run(`zip -q -r -X "${out}" "${fileBase}"`, join(work, 'pack'));
    console.log(out);
  }
}
