const root = document.getElementById('boilr-hub')
const one = (selector) => root.querySelector(selector)
const many = (selector) => Array.from(root.querySelectorAll(selector))
const games = {
  pulse: {
    name: 'Pulse',
    url: one('.br-arcade .br-play').href,
    tag: 'Free-for-all · Up to 16 players · 5 min',
    pitch:
      'Drop onto the rooftops. Chain three jumps with an air dash and take down the other pilots before the clock runs out.',
    join: 'All pilots share one public arena. Send a friend this link to join the same match if there’s space.',
    qr: '/assets/pulse-qr.svg',
    photos: ['rooftops', 'server-room', 'impact'],
    alts: ['Pilots on the rooftops at sunset', 'The neon server room', 'A plane hits the arena'],
  },
  doors: {
    name: 'Doors Down',
    url: one('.br-survival .br-play').href,
    tag: 'Co-op survival · 1–4 players · 15 min',
    pitch:
      'The night shift is missing. Board up the windows, fight off the infected and get the last gondola running before time runs out.',
    join: 'Choose Co-op for the public bunker. Anyone with the link can join an open seat. Solo starts a private run.',
    qr: '/assets/doors-qr.svg',
    photos: ['cover', 'ridge', 'tunnel'],
    alts: [
      'Survivors battle the infected in Bunker 04',
      'The gondola at North Ridge',
      'A chase through the service tunnel',
    ],
  },
  frontline: {
    name: 'Frontline Rally',
    url: one('.br-rally .br-play').href,
    shareURL: 'https://boilr.dev/frontline-rally/',
    tag: 'Rally · 1–4 drivers · Alpha',
    pitch:
      'It’s 5 AM on Mill Road. Take a worn car through 6.35 km of wet tarmac, gravel and mud. Pull into Bay 07 for repairs between laps.',
    join: 'Drive now pairs you with other drivers on Mill Road. Pick Solo for a lap alone or Invite to bring friends. Your garage stays on this device.',
    qr: '/assets/frontline-qr.svg',
    photos: ['mill', 'bay', 'bridge'],
    alts: [
      'Following a red car through the mill district at dawn',
      'A Kestrel with a patched rear window outside the garages',
      'Crossing a steel bridge in the rain from the driver’s seat',
    ],
  },
}
const gameKey = (k) => Object.hasOwn(games, k)
const demo = [
  [
    'One host, one backup',
    'Player 1 forwards the action. Player 2 already has a connection to everyone and receives their updates. Try cutting the host’s connection.',
    'Disconnect host',
  ],
  [
    'The backup steps in',
    'Player 2 starts forwarding updates while the lobby chooses a new host. Players 3 and 4 can see each other move again before the handoff is official.',
    'Finish handoff',
  ],
  [
    'The match continues',
    'Player 2 takes over. In local tests, the longest gap in movement updates was 175–200 ms. When Player 3 also lost contact with the backup, it grew to 525–800 ms.',
    'Reset demo',
  ],
]
let view = 'games',
  share = '',
  step = 0
const lab = one('[data-view="engine"] .br-lab'),
  box = one('.br-sharebox'),
  launch = one('.br-launch')
function handoff(stage) {
  step = stage
  lab.dataset.step = String(step)
  one('.br-labtext h2').textContent = demo[step][0]
  one('.br-labtext p').textContent = demo[step][1]
  one('#br-drop').textContent = demo[step][2]
  one('.br-one b').textContent = step === 0 ? 'P1 · Host' : 'P1 · Offline'
  one('.br-two b').textContent = ['P2 · Backup', 'P2 · Forwarding', 'P2 · Host'][step]
  one('.br-three b').textContent = step === 2 ? 'P3 · Backup' : 'P3'
}
function address(el, game) {
  const dock = el.querySelector('.br-qrdock')
  const image = new Image()
  image.src = game.qr
  image.alt = 'Scan to play ' + game.name
  dock.replaceChildren(image)
  el.querySelector('input').value = game.shareURL || game.url
  el.querySelector('button[data-copy]').textContent = 'Copy link'
}
function gallery(idx) {
  const game = games[view]
  const image = one('.br-gallery-main')
  image.style.backgroundImage = 'var(--' + game.photos[idx] + ')'
  image.setAttribute('aria-label', game.alts[idx])
  many('[data-frame]').forEach((el, i) => {
    el.style.backgroundImage = 'var(--' + game.photos[i] + ')'
    el.setAttribute('aria-pressed', String(i === idx))
    el.setAttribute('aria-label', game.alts[i])
  })
}
function revealShare(key) {
  share = key
  box.hidden = !share
  many('[data-share]').forEach((b) => b.setAttribute('aria-expanded', String(b.dataset.share === share)))
  if (share) {
    const game = games[share]
    one('.br-sharebox h3').textContent = 'Share ' + game.name
    address(box, game)
  }
}
function display(next) {
  view = next
  const playing = gameKey(view)
  many('[data-view]').forEach((el) => {
    el.hidden = el.dataset.view !== (playing ? 'launch' : view)
  })
  many('nav [data-go]').forEach((el) => {
    if (el.dataset.go === (playing ? 'games' : view)) el.setAttribute('aria-current', 'page')
    else el.removeAttribute('aria-current')
  })
  if (playing) {
    const game = games[view]
    launch.dataset.game = view
    one('.br-brief .br-label').textContent = game.tag
    one('.br-brief h1').textContent = game.name
    one('.br-pitch').textContent = game.pitch
    one('.br-start-game').href = game.url
    one('.br-public').textContent = game.join
    address(launch, game)
    gallery(0)
  }
  revealShare('')
  handoff(0)
}

let displayedURL
function route() {
  // Give copied links a real path with its own preview. Keep old #frontline bookmarks working.
  const rallyPage = location.pathname === '/frontline/' || location.pathname === '/frontline/index.html'
  const section = location.hash.slice(1) || (rallyPage ? 'frontline' : '')
  const path = section === 'frontline' ? '/frontline/' : '/'
  if (rallyPage || section === 'frontline') {
    const url = path + location.search + (section === 'frontline' ? '' : location.hash)
    if (url !== location.pathname + location.search + location.hash) history.replaceState(null, '', url)
  }
  document.querySelector('link[rel="canonical"]').href = 'https://boilr.dev' + path
  displayedURL = location.href
  const pages = { games: 'Play together', engine: 'Boilr Engine', updates: 'Updates', about: 'About' }
  display(gameKey(section) || Object.hasOwn(pages, section) ? section : 'games')
  const title = games[view]?.name || pages[view]
  document.title = title + ' · Boilr'
  one('.br-announcement').textContent = title
  if (document.activeElement.closest('[hidden]')) {
    const target = gameKey(view) ? one('.br-back') : one('nav button[aria-current]')
    target.focus({ preventScroll: true })
  }
  window.scrollTo(0, 0)
}

many('[data-go]').forEach((button) => {
  button.onclick = () => {
    const next = '#' + button.dataset.go
    if (location.hash === next) route()
    else location.hash = next
  }
})
many('[data-frame]').forEach((button) => (button.onclick = () => gallery(Number(button.dataset.frame))))
one('#br-drop').onclick = () => handoff((step + 1) % demo.length)

many('[data-share]').forEach((button) => {
  button.onclick = () => {
    revealShare(button.dataset.share === share ? '' : button.dataset.share)
    if (share) {
      box.scrollIntoView({ block: 'nearest' })
      box.querySelector('input').focus({ preventScroll: true })
      box.querySelector('input').select()
    }
  }
})
function closeShare() {
  const trigger = one('[data-share][aria-expanded=true]')
  revealShare('')
  trigger?.focus()
}
one('.br-close').onclick = closeShare
root.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && share) closeShare()
})
many('input[readonly]').forEach((input) => (input.onclick = () => input.select()))
many('[data-copy]').forEach((button) => {
  button.onclick = async () => {
    const field = button.previousElementSibling
    try {
      await navigator.clipboard.writeText(field.value)
      button.textContent = 'Copied!'
      one('.br-announcement').textContent = 'Game link copied'
    } catch {
      field.focus()
      field.select()
      button.textContent = 'Link selected'
      one('.br-announcement').textContent = 'Link selected for manual copy'
    }
    setTimeout(() => {
      button.textContent = 'Copy link'
    }, 2300)
  }
})
// Crossing paths can fire only popstate, while a hash change can fire both events.
function syncRoute() {
  if (location.href !== displayedURL) route()
}
window.addEventListener('popstate', syncRoute)
window.addEventListener('hashchange', syncRoute)
route()
