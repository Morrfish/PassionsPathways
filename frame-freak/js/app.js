import * as DB from './db.js';
import { $, $$, modal, closeModal } from './ui.js';
import { Maker } from './maker.js';
import { Library } from './library.js';
import { Studio } from './studio.js';
import { initLayout } from './layout.js';

const HELP = `
<h2>How Frame Freak works</h2>
<ol>
  <li><b>① Make</b> — drop in a picture (a drawing, a cartoon, a toy photo, a PNG). Frame Freak cuts away the background,
  squishes the colors into a few clay colors and puffs the picture up into a 3D clay figure.
  Pick <b>2D Cutout</b> to keep it flat like paper, or <b>Clay Shape</b> for balls, blocks and coils.
  Click any color swatch (or click on the picture) to recolor that part. Then <b>Save to Library</b>.</li>
  <li><b>② Library</b> — everything you save, sorted by category. Search, rename, copy, edit again, or export the whole library to a file to share it.</li>
  <li><b>③ Scene</b> — add things from your library, pick a set and lights, then click a character to:
    <ul>
      <li>move / turn / resize it (drag the arrows, or W / E / R keys),</li>
      <li>stack premade <b>motions</b> (bounce, waddle, walk, dance, pop in…) with start and end times,</li>
      <li>give it an animated <b>face</b> — blinking eyes and a talking mouth. Use “Place eyes / Place mouth” and click on the character.</li>
    </ul>
  </li>
  <li><b>Voices</b> — turn on the 🎤 mic and talk: the mouth moves in real time. Press <b>1–9</b> to switch which character you are voicing.
    <b>🎙 Record a voice line</b> plays the scene and saves your voice for that character, so you can record each character one at a time.
    You can also add audio files (songs, sound effects, recorded voices) and choose whose mouth they move.</li>
  <li><b>Voice effects</b> — give each character a robot, monster, chipmunk, deep, echo, cave or radio voice (in its Voice panel). Tick <b>🎧 Hear me</b> to hear it while you talk (use headphones).</li>
  <li><b>Sound effects</b> — pick boing, pop, whoosh, drum roll and more from the <b>＋ Sound effect</b> menu; they land at the current time.</li>
  <li><b>● Record video</b> — counts down, shows a title card, plays the scene from the start and saves a movie (MP4 where supported) with all the sound, your logo in the corner and a “Made with Frame Freak” ending. Turn those on/off under <b>Video export</b>.</li>
  <li><b>Undo / redo</b> — ↶ ↷ buttons or Ctrl+Z / Ctrl+Y in the scene.</li>
  <li><b>Timeline (mini DAW)</b> — click clips to select (Shift/Ctrl adds), drag to move (they snap to the grid and to each other), drag a clip's edges to trim, drag its top corners to fade. <b>S</b> splits at the playhead, Ctrl+C / X / V / D copy, cut, paste and duplicate, Delete removes, arrow keys nudge. Right-click a clip for reverse, normalize, fades and more. Each row has Mute, Solo and volume; Shift-drag on the ruler (or the [ ] buttons) makes a loop region. Drop audio files from your computer onto a row. 💾 Export audio saves the whole soundtrack as a WAV.</li>
  <li><b>Music vs. talking</b> — only clips on a character's row move a mouth. Each clip can be 👄 Talks, 🎤 Sings along (follows just the vocals) or 🔇 No mouth. Imported files that sound like music are set to 🔇 automatically.</li>
  <li><b>Faces</b> — 20 eye styles, 19 mouth styles that make all 12 letter-sound shapes, or upload your own PNG/SVG eyes and mouths. Face actions (wink, eye roll, grin, scream…) live in the Motions list.</li>
  <li><b>Text &amp; shapes</b> — titles, speech bubbles, captions, stars, arrows… drag, resize, rotate and double-click to type. Also 3D clay text and clay shapes.</li>
  <li><b>Saving</b> — everything saves automatically. <b>💾 Save project</b> makes a file of a scene (with its characters and voices); <b>Back up everything</b> in the Library saves it all.</li>
  <li><b>YouTube</b> — choose a size under <b>Video export</b> (HD or Shorts), record, then press <b>▶ Upload to YouTube</b>.</li>
</ol>
<h3>Tips</h3>
<ul>
  <li>Wear headphones when recording with the mic so the speakers don't leak into your voice.</li>
  <li>“Stop-motion steps” at 12 fps plus clay “boil” makes it feel hand-animated.</li>
  <li>Everything is saved in this browser automatically. Export your library to back it up or move it to another computer.</li>
  <li><b>Camera shots</b> — set up a view, then drag a move from the timeline's camera bar (📷 Still, 🔍 Push in, 🔙 Pull out, ↔ Pan, ⟲ Orbit, ⬆ Crane, 🔭 Zoom, 🤳 Handheld, 🎯 Close-up, 👣 Follow, 🏞 Wide) onto a <b>Camera</b> line. Drag shots to move them, pull their edges to set how long they run. Higher camera lines win: a wide shot on Camera 1 the whole time plus a close-up on Camera 2 cuts to the close-up and back. Click a shot to change it (its view, strength, character, Cut or Blend).</li>
  <li><b>Your own set</b> — under Set &amp; lights add a <b>background picture</b> and a <b>floor picture</b> (tile or stretch), and hide the set's decorations if you like.</li>
  <li><b>Arrange the screen</b> — drag the bars between the panels and the picture to resize them, or click a bar's arrow (or double-click the bar) to hide that panel. The bar under the picture makes it taller or hides the bottom area. Your layout is remembered.</li>
  <li><b>See the whole picture</b> — ⛶ Big view (F) hides the panels and timeline, ⤢ Full screen (Shift+F) fills the monitor (Esc leaves), ▾ folds just the timeline, and “Big view when I press Play” does it for you.</li>
  <li>Keys in the scene: Space play/stop · F big view · Home back to start · Delete remove · D copy · Esc deselect · 0 = nobody talking.</li>
</ul>`;

class App {
  constructor() {
    this.tab = 'create';
    this.objects = [];
  }
  async start() {
    $$('.tabs button').forEach(b => b.onclick = () => this.showTab(b.dataset.tab));
    $('#helpBtn').onclick = () => modal(HELP);
    $('#modalClose').onclick = closeModal;
    $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
    initLayout();
    this.maker = new Maker(this);
    this.library = new Library(this);
    this.studio = new Studio(this);
    await this.loadObjects();
    await this.studio.start();
    const hideSplash = () => $('#splash').classList.add('gone');
    $('#splashGo').onclick = hideSplash;
    $('#splashHelp').onclick = () => { hideSplash(); modal(HELP); };
    window.addEventListener('beforeunload', () => this.studio.saveNow());
    const desk = window.frameFreakDesktop;
    if (desk) {
      desk.onFlush(() => this.studio.saveNow().finally(() => desk.flushed()));
      desk.ready();
    }
  }
  async loadObjects() {
    this.objects = await DB.all('objects');
    this.library.render();
  }
  async objectsChanged(id) {
    await this.loadObjects();
    if (id) await this.studio.objectChanged(id);
    this.studio.renderCast();
  }
  showTab(t) {
    this.tab = t;
    $$('.tabs button').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
    $$('.tab').forEach(s => s.classList.toggle('active', s.id === 'tab-' + t));
    if (t === 'library') this.library.render();
    window.dispatchEvent(new Event('resize'));
  }
}

const app = new App();
window.clayApp = app;
app.start().catch(e => { console.error(e); alert('Frame Freak could not start: ' + e.message); });
