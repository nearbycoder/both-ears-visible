import { icon } from '../icons.js';
import { lines } from './lines.js';
import { reasons, labels, exportStrip } from './camera.js';
import { setup, canvas, bone, write, ink, link, grain } from './ink.js';

const button = (id, txt, symbol = '', kind = '') =>
  '<button class="action ' +
  kind +
  '" data-action="' +
  id +
  '">' +
  (symbol ? icon(symbol) : '') +
  '<span>' +
  txt +
  '</span></button>';
const primary = (id, txt, symbol) => button(id, txt, symbol, 'primary');
const small = (id, txt, symbol) =>
  '<button class="smallbtn" data-action="' +
  id +
  '" aria-label="' +
  txt +
  '" title="' +
  txt +
  '">' +
  icon(symbol) +
  '</button>';
const linkButton = (id, t) => '<button class="link" data-action="' + id + '">' + t + '</button>';
const tag = t => '<p class="tag">' + t + '</p>';
const title = t => '<h2 id="heading">' + t + '</h2>';
const close = () => small('back', 'Back', 'close');
const serial = e => String(e.no).padStart(3, '0');
const save = () => button('save', 'Save strip', 'download');
const speech = (...ids) => ids.map(id => lines[id][0]).join(' ');
const speaker = (...ids) =>
  '<div class="quote"><img alt="" src="../art/mabel.webp">' +
  (ids.length ? '<p>' + speech(...ids) : '<p data-quote>Try again as soon as you like.') +
  '</p></div>';
const rail = '<div class="ribbon">' + icon('plane') + ' BELL ISLAND AIR <i></i> GATE 04</div>';
const hints = [
  '',
  'Start with a bow, then tuck your chin. Wait for both ears and the nose to light up.',
  'Watch the dots at the tips of both ears. Each one has to stay inside the oval.',
  'Keep the dot on your muzzle between the little corner marks for the whole sweep.',
  'The ghost shows where you started. Wait for the wobble to settle before the sweep.',
  'The ceiling came with the booth. Let the bow settle on its stop before you let go.',
  'Unwind the curl all the way. Then catch Bow and Curl in their green bands.',
  'Tuck your chin until your ears are level. They have to stay there through the flash.',
];
const fails = [
  '',
  'Knees only.',
  'One ear short.',
  'By a nose.',
  'Too wobbly.',
  'Ceiling tile.',
  'All tied up.',
  'Other way up.',
];

function welcome(app) {
  const again = app.book.progress;
  const n = again ? again.entry.shots.length + 1 : 1;
  const pending = app.book.wins && !app.book.reunion;
  return (
    '<div class="boarding">' +
    rail +
    '<div class="boarding-grid"><div class="keyart"></div><div class="copy">' +
    tag('Passport photos · 1 player') +
    title('Both Ears<br><em>Visible</em>') +
    '<p>Bev has a flight to catch. Fit a giraffe into a human photo booth and get <b>four sharp photos in a row.</b></p>' +
    '<div class="start-choices">' +
    (pending && !again
      ? primary('memory', 'Cross the border', 'plane')
      : primary(
          again ? 'continue' : 'start',
          again ? 'Resume · Photo ' + n : 'Enter booth',
          again ? 'play' : 'camera'
        )) +
    '<div class="links">' +
    linkButton('help', 'How to play') +
    linkButton('modes', 'Other trips') +
    '</div></div></div></div>' +
    '<div class="ticketfoot"><span>' +
    icon('plane') +
    ' BELL ISLAND</span>' +
    '<a class="coffee" href="https://buymeacoffee.com/nearbycoder" target="_blank" rel="noopener noreferrer" title="Open nearbycoder’s Buy Me a Coffee page in a new tab"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h1a3 3 0 0 1 0 6h-1M8 3v2M13 3v2"/></svg>Buy me a coffee</a>' +
    '<div>' +
    small('album', 'Photo album', 'album') +
    small('settings', 'Settings', 'settings') +
    small('sound', app.book.options.mute ? 'Unmute' : 'Mute', app.book.options.mute ? 'mute' : 'audio') +
    '</div></div></div>'
  );
}

function help() {
  return (
    close() +
    tag('Passport office · Form 04') +
    title('How to play') +
    '<p>Fit <b>both ears</b> inside the oval and keep the <b>nose dot</b> between the corner marks. A green oval means you’re lined up.</p>' +
    '<table><thead><tr><th>Bend</th><th>Keys</th><th>Pad</th><th>Action</th></tr></thead><tbody>' +
    [
      ['Bow', 'A', 'LB', 'Fold down'],
      ['Curl', 'S', 'X', 'Bend back'],
      ['Tuck', 'D', 'RB', 'Turn upright'],
      ['Shutter', 'Space', 'A', 'Press & release'],
    ]
      .map(r => '<tr>' + r.map(t => '<td>' + t + '</td>').join('') + '</tr>')
      .join('') +
    '</tbody></table><p><b>Keyboard &amp; gamepad</b> · Hold bends together. Let go to spring back. Pause with Esc or Start.</p>' +
    '<p><b>Touch &amp; mouse</b> · Tap a bend to hold it. Tap again to release. The little slider shows how far you’ve bent.</p>' +
    '<p><b>Catch a bend</b> · Release inside its green band. The button turns green and the rail holds it for you.</p>' +
    '<p><b>Let go of the shutter.</b> Three ticks, then a half-second sweep. Stay still until the flash. One bad photo ejects the strip. Take as long as you like between shots.</p>' +
    '<div class="actions">' +
    primary('back', 'Got it', 'check') +
    button('settings', 'Settings', 'settings') +
    '</div>'
  );
}

function settings(app) {
  const o = app.book.options;
  const checkbox = (k, t) =>
    '<label class="switch"><input type="checkbox" data-setting="' +
    k +
    '"' +
    (o[k] ? ' checked' : '') +
    '><span>' +
    t +
    '</span></label>';
  return (
    close() +
    tag('Operator controls') +
    title('Booth settings') +
    '<div class="levels">' +
    ['music', 'effects', 'voice']
      .map(
        k =>
          '<label><span>' +
          k +
          '</span><input type="range" min="0" max="100" step="5" data-setting="' +
          k +
          '" value="' +
          o[k] +
          '"><output>' +
          o[k] +
          '</output></label>'
      )
      .join('') +
    '</div>' +
    '<div class="switches">' +
    checkbox('mute', 'Mute all') +
    checkbox('captions', 'Voice captions') +
    checkbox('motion', 'Motion & flash') +
    checkbox('sticky', 'Tap mode') +
    checkbox('gentle', 'Wider catches') +
    '</div>' +
    '<p class="small"><b>Tap mode</b> lets you toggle bends on keys or gamepad too. Switch off <b>motion &amp; flash</b> for less movement. <b>Wider catches</b> slows the bends and broadens the green bands from your next strip.</p>' +
    (!app.book.local ? '<p>Storage unavailable. Photos last until you leave this tab.</p>' : '') +
    '<div class="actions">' +
    primary('back', 'Done', 'check') +
    button('sample', 'Voice test', 'audio') +
    '</div>'
  );
}
function menu(app) {
  return (
    close() +
    tag('Strip ' + serial(app.run.entry) + ' · ' + (app.g.mode ? 'Ferry visa' : 'Bell Island Air')) +
    title('Curtain closed') +
    '<p>Your pose is on hold. The plane will wait.' +
    (app.input.latched ? ' Tap a lit bend to release it after you resume.' : '') +
    '</p><div class="menu-grid">' +
    primary('back', 'Resume', 'play') +
    button('help', 'How to play', 'help') +
    button('settings', 'Settings', 'settings') +
    button('album', 'Album', 'album') +
    button('modes', 'Other trips', 'plane') +
    button('retake', 'Start over', 'retry') +
    '</div>' +
    '<p class="small">Esc or Start to pause · M to mute · H for help</p>'
  );
}
function modes(app) {
  const ferry = app.book.wins > 0;
  return (
    close() +
    tag('Ticket counter') +
    title('Pick a trip') +
    '<div class="departures">' +
    primary('choose-air', 'Flight home', 'plane') +
    '<p>Four photos, four seat positions. Take as many strips as you like.</p>' +
    button('choose-bust', 'First strip or bust', 'camera') +
    '<p>A fresh one-strip challenge. One slip and the attempt is over. Save the evidence.</p>' +
    (ferry
      ? button('choose-ferry', 'Ferry visa', 'retry')
      : '<b class="locked">Ferry visa · Locked</b>') +
    '<p>' +
    (ferry
      ? 'Board the rolling ferry with Mum. Time each shutter release to the waves.'
      : 'Clear the airport to unlock a rocking booth at sea.') +
    '</p></div>' +
    (app.book.reunion ? linkButton('postcard', 'See the reunion again') : '')
  );
}
function confirmation() {
  return (
    close() +
    tag('One strip in progress') +
    title('Leave this strip?') +
    '<p>Your unfinished photos will be lost. Strips already in the album are safe.</p>' +
    '<div class="actions">' +
    primary('back', 'Keep playing', 'back') +
    button('replace', 'New strip', 'retry') +
    '</div>'
  );
}
function result(app, entry) {
  const n = entry.shots.length;
  const fault = entry.shots.at(-1).fault;
  const caption =
    n === 4 && fault === 5
      ? 'The bow slipped off the rail. Catch it in the green band and leave it there through the flash.'
      : entry.shots.at(-1).pose.z > 4.5
        ? 'A little too close. Curl away from the glass before you squeeze the bulb.'
        : hints[fault];
  return (
    '<div class="receipt"><div class="print"></div><div class="copy">' +
    tag(
      (entry.challenge ? 'First strip or bust' : 'Strip ' + serial(entry)) + ' · ' + (n - 1) + ' of 4'
    ) +
    '<div class="stamp">REJECTED</div>' +
    title(fails[fault]) +
    '<p>' +
    caption +
    '</p>' +
    speaker() +
    '<div class="actions">' +
    primary('retry', entry.challenge ? 'New challenge' : 'Try again', 'retry') +
    save() +
    '</div>' +
    '<div class="links">' +
    linkButton('help', 'How to play') +
    linkButton('modes', 'Other trips') +
    linkButton('settings', 'Settings') +
    '</div>' +
    '</div></div>'
  );
}

function photoList(app) {
  const b = app.book,
    n = b.prints.length;
  const stat = (num, word) => '<span><b>' + num + '</b>' + word + '</span>';
  return (
    close() +
    tag(b.local ? 'Last 24 strips · Saved on this device' : 'Session only · Storage unavailable') +
    title('Photo album') +
    '<div class="stats">' +
    stat(b.wins, 'Flights') +
    stat(b.losses, 'Rejected') +
    stat(b.firsts, 'First tries') +
    stat(b.ferry, 'Visas') +
    stat(b.best + '%', 'Best') +
    '</div>' +
    (n
      ? '<div class="thumbnails">' +
        b.prints
          .map(
            (e, i) =>
              '<button data-action="open-' +
              i +
              '" aria-label="Strip ' +
              serial(e) +
              ' ' +
              (e.shots.at(-1).fault ? 'rejected' : 'approved') +
              '"><span data-thumb="' +
              i +
              '"></span><small>#' +
              serial(e) +
              '</small></button>'
          )
          .join('') +
        '</div>'
      : '<p>Nothing developed yet. Your good photos and your disasters will turn up here.</p>') +
    '<div class="actions">' +
    primary('back', 'Back', 'back') +
    (b.reunion ? button('postcard', 'Family photo', 'camera') : '') +
    '</div>'
  );
}
function single(app) {
  const e = app.book.prints[app.index];
  const fault = e.shots.at(-1).fault;
  return (
    close() +
    '<div class="receipt"><div class="print"></div><div class="copy">' +
    tag((e.mode ? 'Ferry' : 'Airport') + ' · Strip ' + serial(e)) +
    title(reasons[fault]) +
    '<ol class="tally">' +
    e.shots
      .map(
        (shot, i) => '<li>' + labels[i] + ' <b>' + (shot.fault ? '×' : shot.quality + '%') + '</b></li>'
      )
      .join('') +
    '</ol>' +
    '<div class="actions">' +
    save() +
    '</div><div class="actions">' +
    small('prev', 'Previous strip', 'back') +
    '<span>' +
    (app.index + 1) +
    ' / ' +
    app.book.prints.length +
    '</span>' +
    small('next', 'Next strip', 'arrow') +
    '</div></div></div>'
  );
}
function checking(app, e) {
  return (
    '<div class="receipt"><div class="print invert"></div><div class="copy">' +
    tag('Border control · ' + serial(e)) +
    '<div class="stamp approved">APPROVED</div>' +
    title(e.challenge ? 'First try!' : e.mode ? 'Sea legs!' : 'All four!') +
    '<p>Sharpness <b>' +
    Math.round(app.g.total / 4) +
    '%</b> · ' +
    (e.mode ? 'Ferry visa' : 'Passport granted') +
    '</p>' +
    '<div class="officer"><img src="../art/mabel.webp" alt="Officer Mabel waves you through."><p>' +
    (e.mode ? speech('approved') : speech('four', 'home')) +
    '</p></div>' +
    '<div class="actions">' +
    primary(e.mode ? 'finish' : 'memory', e.mode ? 'Disembark' : 'Cross the border', 'arrow') +
    save() +
    '</div></div></div>'
  );
}
function memory() {
  return (
    '<div class="keepsake"><figure class="old"><img width="860" height="860" src="../art/ears.webp" alt="Mum looks down. At the bottom of her old passport photo, two little ears poke into the frame."><figcaption>Mum &amp; Bev · Bell Island</figcaption></figure>' +
    '<div class="copy">' +
    tag('Thirty years ago') +
    title('The first photo') +
    '<p>Mabel slips an old passport across the counter. Look at the bottom edge.</p>' +
    speaker('letter', 'together') +
    primary('landing', 'Fly home', 'plane') +
    '</div></div>'
  );
}
function landing() {
  return (
    tag('Arrivals · Bell Island') +
    title('One more photo?') +
    '<p>Mum’s at the end of the pier. For once there’s room for both of you.</p>' +
    '<div class="itinerary"><span>04</span><i></i>' +
    icon('plane') +
    '<i></i><span>01</span></div>' +
    speaker('camera', 'neck') +
    '<div class="actions">' +
    primary('together', 'Take the photo', 'camera') +
    '</div>'
  );
}
function postcard(app, archived = false) {
  return (
    (archived ? close() : '') +
    '<div class="keepsake"><figure class="old"><img id="home-photo" width="1448" height="1086" src="../art/home.webp" alt="Bev and her mum lean together, necks forming a heart on the pier at Bell Island."><figcaption>Both of us · Bell Island</figcaption></figure>' +
    '<div class="copy">' +
    tag('Home at last') +
    title('All four ears.') +
    '<p>Two photographs, thirty years apart. Mum puts them side by side, at just the right height.</p>' +
    '<div class="actions">' +
    primary('download-family', 'Save photo', 'download') +
    (archived ? button('back', 'Back', 'back') : button('finish', 'Next trip', 'arrow')) +
    '</div></div></div>'
  );
}
function finish(app) {
  const ferry = app.run.entry?.mode;
  return (
    tag('Passport office · End of shift') +
    title(ferry ? 'Fair winds, Bev.' : 'See you at sea.') +
    '<p>' +
    (ferry
      ? 'The ferry captain makes a note to raise the booth. By morning the chair is taller.'
      : 'Mabel’s new assignment is on the ferry. The good news is you’ve got a visa appointment. The bad news is the booth rocks.') +
    '</p>' +
    '<div class="menu-grid">' +
    primary('choose-ferry', ferry ? 'Sail again' : 'Ferry visa', 'plane') +
    button('choose-air', 'Fly again', 'retry') +
    button('choose-bust', 'First strip or bust', 'camera') +
    button('album', 'Album', 'album') +
    button('settings', 'Settings', 'settings') +
    button('lobby', 'Title screen', 'back') +
    '</div>'
  );
}

const pages = {
  welcome,
  help,
  settings,
  menu,
  modes,
  confirm: confirmation,
  reject: result,
  album: photoList,
  single,
  checking,
  memory,
  landing,
  arrival: postcard,
  postcard: app => postcard(app, true),
  finish,
};
export function showPaper(app) {
  const el = app.dialog,
    name = app.page;
  const entry = name === 'single' ? app.book.prints[app.index] : app.run.entry;
  // Warm each print one scene ahead without loading the ending on the title screen.
  if (name === 'checking' && !entry.mode) new Image().src = '../art/ears.webp';
  if (name === 'memory') new Image().src = '../art/home.webp';
  const main = pages[name](app, name === 'arrival' ? false : entry);
  el.innerHTML = '<div class="card" data-card="' + name + '">' + main + '</div>';
  if (['reject', 'checking', 'single'].includes(name)) {
    const photo = exportStrip(entry, 2);
    photo.setAttribute('role', 'img');
    photo.setAttribute(
      'aria-label',
      'Strip ' + serial(entry) + '. ' + entry.shots.map(s => reasons[s.fault]).join('. ')
    );
    el.querySelector('.print').append(photo);
  }
  if (name === 'album') {
    for (const item of el.querySelectorAll('[data-thumb]'))
      item.append(exportStrip(app.book.prints[+item.dataset.thumb], 1));
  }
  if (!el.open) el.showModal();
  const tallForm = ['help', 'settings', 'album'].includes(name) && el.scrollHeight > el.clientHeight + 1;
  const focus =
    el.querySelector('.thumbnails button') ||
    (!tallForm && el.querySelector('.primary')) ||
    el.querySelector('button,input');
  focus?.focus({ preventScroll: true });
  el.scrollTop = 0;
}

function download(el, name) {
  el.toBlob(blob => {
    if (!blob) return;
    const a = document.createElement('a');
    a.download = name + '.png';
    a.href = URL.createObjectURL(blob);
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30000);
  }, 'image/png');
}
export function downloadPrint(app) {
  const entry = app.page === 'single' ? app.book.prints[app.index] : app.run.entry;
  download(exportStrip(entry), 'bev-strip-' + serial(entry));
}
export async function saveReunion(app) {
  const photo = app.dialog.querySelector('#home-photo');
  const button = app.dialog.querySelector('[data-action="download-family"]');
  if (button.getAttribute('aria-busy') === 'true') return;
  button.setAttribute('aria-busy', 'true');
  const label = button.querySelector('span');
  label.setAttribute('aria-live', 'polite');
  if (photo.complete && !photo.naturalWidth) photo.src = '../art/home.webp';
  try {
    await photo.decode();
  } catch {
    label.textContent = 'Try again';
    return;
  } finally {
    button.removeAttribute('aria-busy');
  }
  label.textContent = 'Save photo';
  const el = canvas(1536, 1280),
    c = setup(el.getContext('2d'));
  c.fillStyle = bone;
  c.fillRect(0, 0, 1536, 1280);
  c.drawImage(photo, 44, 44, 1448, 1086);
  write(c, 'Both Ears Visible', 58, 1200, 64, ink, 'Lilita', 'left');
  write(c, 'MUM & BEV   /   BELL ISLAND', 1472, 1200, 36, ink, 'Code', 'right');
  grain(c, 0, 0, 1536, 1280, 0.14, 1.4);
  download(el, 'bev-and-mum');
}
