// Enregistre les plans de la vidéo de présentation contre la pile HomeFlix démarrée (http://localhost:8080).
// Usage (depuis homeflix/e2e) : node video/record-demo.mjs [scène…]   — sans argument : toutes les scènes.
// Prérequis : ./scripts/reset-demo.sh --yes fait juste avant, Sintel absent de demo-media/ (il arrive par le P2P).
import { chromium } from '@playwright/test'
import { randomBytes } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE_URL = process.env.E2E_BASE_URL ?? 'http://localhost:8080'
const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const CREDENTIALS = fileURLToPath(new URL('../../.demo-credentials', import.meta.url))

// Films utilisés : à adapter si votre catalogue diffère.
const FILM = process.env.DEMO_FILM ?? 'Big Buck Bunny' // film repris par Alice, ajouté à « Ma liste »
const SEARCH = process.env.DEMO_SEARCH ?? 'Tears' // titre tapé dans la recherche (repli : le film ci-dessus)
const GENRE = process.env.DEMO_GENRE ?? 'Animation'
const NEW_ACCOUNT = process.env.DEMO_NEW_ACCOUNT ?? 'mamie-jo'
// Noms des deux profils de demo-famille, ceux de la voix off. reset-demo.sh crée Alice et Bob : Alice est renommée.
const PROFILE_A = process.env.DEMO_PROFILE_A ?? 'Momo'
const PROFILE_B = process.env.DEMO_PROFILE_B ?? 'Bob'
const P2P_TITLE = 'Sintel'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

/** Mot de passe de démonstration, lu dans le fichier écrit par reset-demo.sh (jamais affiché). */
function demoPassword() {
  let text
  try {
    text = readFileSync(CREDENTIALS, 'utf8')
  } catch {
    throw new Error('homeflix/.demo-credentials introuvable : lancez ./scripts/reset-demo.sh --yes avant.')
  }
  const line = text.split('\n').find((l) => l.startsWith('mot_de_passe='))
  if (!line) throw new Error('Mot de passe absent de homeflix/.demo-credentials.')
  return line.slice('mot_de_passe='.length).trim()
}

// Curseur visible : les vidéos de Playwright n'affichent pas la souris.
function installCursor() {
  const add = () => {
    if (document.getElementById('__demo_cursor')) return
    const c = document.createElement('div')
    c.id = '__demo_cursor'
    Object.assign(c.style, {
      position: 'fixed', left: '0', top: '0', width: '22px', height: '22px', margin: '-11px 0 0 -11px',
      borderRadius: '50%', background: 'rgba(246,134,87,.35)', border: '2px solid #F68657',
      pointerEvents: 'none', zIndex: '2147483647', transform: 'translate(-100px,-100px)',
    })
    document.documentElement.appendChild(c)
    let x = -100, y = -100, s = 1
    const draw = () => { c.style.transform = `translate(${x}px,${y}px) scale(${s})` }
    addEventListener('mousemove', (e) => { x = e.clientX; y = e.clientY; draw() }, true)
    addEventListener('mousedown', () => { s = 0.7; draw() }, true)
    addEventListener('mouseup', () => { s = 1; draw() }, true)
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', add)
  else add()
}

/** Souris « humaine » : déplacements progressifs, petite pause avant chaque clic. */
function humanMouse(page) {
  let pos = { x: 800, y: 450 }
  const moveTo = async (x, y) => {
    const steps = Math.max(10, Math.round(Math.hypot(x - pos.x, y - pos.y) / 10))
    await page.mouse.move(x, y, { steps })
    pos = { x, y }
  }
  const point = async (target, fx = 0.5, fy = 0.5) => {
    const locator = target.filter({ visible: true }).first() // un lien peut exister deux fois (menu mobile)
    await locator.waitFor()
    await locator.scrollIntoViewIfNeeded()
    const box = await locator.boundingBox()
    if (!box) throw new Error(`Élément invisible : ${locator}`)
    await moveTo(box.x + box.width * fx, box.y + box.height * fy)
    await sleep(300)
  }
  const click = async (locator, fx, fy) => {
    await point(locator, fx, fy)
    await page.mouse.down()
    await sleep(90)
    await page.mouse.up()
  }
  // Redessine le curseur après un chargement complet de page.
  const refresh = () => page.mouse.move(pos.x, pos.y)
  return { moveTo, point, click, refresh }
}

async function type(page, mouse, locator, text) {
  await mouse.click(locator)
  await page.keyboard.type(text, { delay: 75 })
}

/** Ouvre un contexte ; `video` : nom du fichier .webm produit dans out/ (null : pas d'enregistrement). */
// Vidéo : page en 1600×900, filmée à cette taille (Playwright ignore deviceScaleFactor pour la vidéo) ;
// agrandie à 1080p au montage, les textes restent plus gros qu'en 1920 natif. Captures PNG : 1920×1080 nettes.
const VIDEO_SIZE = { width: 1600, height: 900 }

async function openContext(browser, { video = null, reducedMotion = 'reduce' } = {}) {
  const context = await browser.newContext({
    baseURL: BASE_URL,
    locale: 'fr-FR',
    ...(video
      ? { viewport: VIDEO_SIZE, recordVideo: { dir: `${OUT}tmp`, size: VIDEO_SIZE } }
      : { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1.5 }),
    reducedMotion,
    bypassCSP: true, // nécessaire au curseur injecté ; ne change rien d'autre à l'application
  })
  await context.addInitScript(installCursor)
  const page = await context.newPage()
  const close = async () => {
    const v = page.video()
    await context.close()
    if (v) {
      await v.saveAs(`${OUT}${video}.webm`)
      await v.delete()
      console.log(`  → out/${video}.webm`)
    }
  }
  return { context, page, mouse: humanMouse(page), close }
}

async function login(page, mouse, username, password, { slow = true } = {}) {
  await page.goto('/login')
  await mouse.refresh()
  if (slow) {
    await type(page, mouse, page.getByLabel('Identifiant'), username)
    await type(page, mouse, page.getByLabel('Mot de passe'), password) // champ masqué
    await mouse.click(page.getByRole('button', { name: 'Se connecter' }))
  } else {
    await page.getByLabel('Identifiant').fill(username)
    await page.getByLabel('Mot de passe').fill(password)
    await page.getByRole('button', { name: 'Se connecter' }).click()
  }
}

async function chooseProfile(page, mouse, name) {
  await page.getByRole('heading', { name: 'Qui regarde ?' }).waitFor()
  await sleep(1200)
  await mouse.click(page.getByRole('button', { name }))
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
}

/** Carte d'un film précis : attend que la recherche ait filtré le catalogue. */
const filmCard = (page, title) => page.locator('a[href^="/media/"]').filter({ hasText: title }).first()

/** Clic sur une carte : survol d'abord (l'aperçu s'ouvre), puis clic une fois l'aperçu stable. */
async function openCard(page, mouse, card) {
  await card.waitFor()
  await mouse.point(card)
  await sleep(1500)
  await mouse.click(card)
  try {
    await page.waitForURL(/\/media\//, { timeout: 5000 })
  } catch {
    await page.goto(await card.getAttribute('href')) // filet de sécurité si le clic a touché l'aperçu
    await mouse.refresh()
  }
  await page.locator('.detail__actions a.btn--primary').waitFor()
}

/** Catalogue → recherche → fiche du film. */
async function openFilm(page, mouse, title) {
  await mouse.click(page.getByRole('link', { name: 'Catalogue' }))
  const search = page.getByLabel('Rechercher un titre')
  await search.fill('')
  await type(page, mouse, search, title)
  await sleep(800)
  await openCard(page, mouse, filmCard(page, title))
}

const video = (page) => page.locator('video')
const currentTime = (page) => video(page).evaluate((v) => v.currentTime)

async function waitPlaying(page, min = 1) {
  for (let i = 0; i < 60 && (await currentTime(page)) < min; i++) await sleep(500)
}

/** Renomme Alice et Bob en PROFILE_A et PROFILE_B (par l'API d'Identity) si la voix off utilise d'autres noms. */
async function renameProfiles(password) {
  if (PROFILE_A === 'Alice' && PROFILE_B === 'Bob') return
  const api = (path, init = {}) => fetch(`${BASE_URL}/api/identity/v1${path}`, init)
  const login = await api('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'demo-famille', password }),
  })
  if (!login.ok) throw new Error(`Connexion de demo-famille refusée (HTTP ${login.status}).`)
  const headers = { Authorization: `Bearer ${(await login.json()).accessToken}`, 'Content-Type': 'application/json' }
  const body = await (await api('/profiles', { headers })).json()
  const profiles = Array.isArray(body) ? body : body.items ?? []
  for (const [from, to] of [['Alice', PROFILE_A], ['Bob', PROFILE_B]]) {
    const profile = profiles.find((p) => p.name === from)
    if (!profile || from === to) continue
    const r = await api(`/profiles/${profile.id}`, { method: 'PATCH', headers, body: JSON.stringify({ name: to }) })
    if (!r.ok) throw new Error(`Renommage de ${from} en ${to} impossible (HTTP ${r.status}).`)
    console.log(`Profil « ${from} » renommé en « ${to} ».`)
  }
}

/** La scène admin télécharge Sintel : il ne doit pas déjà être au catalogue. Vérifié avant de filmer quoi que ce soit. */
async function checkSintelAbsent(password) {
  const login = await fetch(`${BASE_URL}/api/identity/v1/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username: 'demo-admin', password }),
  })
  if (!login.ok) throw new Error(`Connexion de demo-admin refusée (HTTP ${login.status}).`)
  const { accessToken } = await login.json()
  const found = await (await fetch(`${BASE_URL}/api/library/v1/media?q=${P2P_TITLE}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })).json()
  if (found.items?.length) {
    throw new Error(`${P2P_TITLE} est déjà au catalogue : retirez-le de homeflix/demo-media/, relancez ./scripts/reset-demo.sh --yes, puis ce script.`)
  }
}

// ─── Scènes ─────────────────────────────────────────────────────────────────────────────────────────────────

/** Sans vidéo : Alice a déjà regardé le début du film, pour remplir « Continuer à regarder ». */
async function prepare(browser, password) {
  const { page, mouse, close } = await openContext(browser)
  await login(page, mouse, 'demo-famille', password, { slow: false })
  await page.getByRole('button', { name: PROFILE_A }).click()
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
  await page.goto('/catalogue')
  await page.getByLabel('Rechercher un titre').fill(FILM)
  await filmCard(page, FILM).click()
  await page.waitForURL(/\/media\//)
  await page.locator('.detail__actions a.btn--primary').click()
  await waitPlaying(page)
  await video(page).evaluate((v) => { v.currentTime = 120 })
  await sleep(3000)
  await page.getByRole('button', { name: 'Mettre en pause' }).click() // la pause enregistre la position
  await sleep(1500)
  await close()
}

/** Plan 4 : l'animation du logo au lancement (session neuve, animations permises). */
async function intro(browser) {
  const { page, close } = await openContext(browser, { video: 'p04_logo_intro', reducedMotion: 'no-preference' })
  await page.goto('/')
  await page.getByLabel('Identifiant').waitFor({ timeout: 20_000 })
  await sleep(1500)
  await close()
}

/** Séquence 1.3 : démo famille (le début sert aussi au plan 5, « Qui regarde ? »). */
async function famille(browser, password) {
  const { page, mouse, close } = await openContext(browser, { video: '1-3_demo_famille' })
  await login(page, mouse, 'demo-famille', password)
  await page.getByRole('heading', { name: 'Qui regarde ?' }).waitFor()
  await sleep(1000)
  await mouse.point(page.getByRole('button', { name: PROFILE_B }))
  await sleep(800)
  await chooseProfile(page, mouse, PROFILE_A)

  // Accueil : « Continuer à regarder ».
  await sleep(2500)
  const continueRow = page.getByRole('heading', { name: 'Continuer à regarder' })
  if (await continueRow.count()) {
    await mouse.point(continueRow)
    await sleep(2000)
  }

  // Recherche par titre puis filtre par genre.
  await mouse.click(page.getByRole('link', { name: 'Catalogue' }))
  await sleep(1500)
  const search = page.getByLabel('Rechercher un titre')
  await type(page, mouse, search, SEARCH)
  await sleep(1500)
  if (!(await page.locator('a[href^="/media/"]').count())) {
    await search.fill('')
    await type(page, mouse, search, FILM.split(' ').at(-1))
  }
  await sleep(2000)
  await search.fill('')
  await sleep(800)
  const genre = page.getByLabel('Genre')
  await mouse.point(genre)
  await genre.selectOption(GENRE)
  await sleep(2500)

  // Fiche puis reprise de lecture.
  await search.fill('')
  await type(page, mouse, search, FILM)
  await sleep(800)
  await openCard(page, mouse, filmCard(page, FILM)) // la carte s'agrandit au survol
  await sleep(2500)
  const play = page.locator('.detail__actions a.btn--primary')
  if (!/Reprendre/.test(await play.innerText())) console.warn('  ! La fiche propose « Lecture » : la préparation n’a pas enregistré de position.')
  await mouse.click(play) // « Reprendre à 2:00 »
  await waitPlaying(page)
  await sleep(3000)
  // Avance dans le film en cliquant sur la barre de progression.
  await mouse.click(page.getByLabel('Position dans la vidéo'), 0.45, 0.5)
  await sleep(3000)
  await mouse.click(page.getByRole('button', { name: 'Mettre en pause' }))
  await sleep(1200)
  await mouse.click(page.getByRole('link', { name: 'Retour à la fiche' }))
  await page.locator('.detail__actions a.btn--primary').waitFor()
  await sleep(1500)
  await mouse.point(page.locator('.detail__actions a.btn--primary')) // le bouton propose la nouvelle position
  await sleep(1500)

  // « Ma liste ».
  const addToList = page.getByRole('button', { name: 'Ajouter à ma liste' })
  if (await addToList.count()) {
    await mouse.click(addToList)
    await page.getByRole('button', { name: 'Dans ma liste' }).waitFor()
  }
  await sleep(1500)

  // Bob : sa liste et sa progression sont vides.
  await mouse.click(page.getByRole('button', { name: /^Menu du profil/ }))
  await sleep(700)
  await mouse.click(page.getByRole('link', { name: 'Changer de profil' }))
  await chooseProfile(page, mouse, PROFILE_B)
  await sleep(2000)
  await mouse.click(page.getByRole('link', { name: 'Ma liste' }))
  await sleep(3000)
  await mouse.click(page.getByRole('link', { name: 'Accueil' }))
  await sleep(3000)
  await close()
}

/** Plans 3 et 6 : l'accueil d'Alice, bannière puis défilement lent. */
async function accueil(browser, password) {
  const { page, mouse, close } = await openContext(browser, { video: 'p03-p06_accueil', reducedMotion: 'no-preference' })
  await login(page, mouse, 'demo-famille', password, { slow: false })
  await page.getByRole('button', { name: PROFILE_A }).click()
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
  await mouse.moveTo(1560, 870) // curseur dans un coin
  await sleep(5000)
  for (let i = 0; i < 6; i++) {
    await page.mouse.wheel(0, 120)
    await sleep(700)
  }
  await sleep(3000)
  await close()
}

/** Plan 17 : la même carte encadrée sur l'accueil, le catalogue et « Ma liste » (captures PNG). */
async function cartes(browser, password) {
  const { page, mouse, close } = await openContext(browser)
  await login(page, mouse, 'demo-famille', password, { slow: false })
  await page.getByRole('button', { name: PROFILE_A }).click()
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
  for (const [path, name] of [['/', 'accueil'], ['/catalogue', 'catalogue'], ['/ma-liste', 'ma-liste']]) {
    await page.goto(path)
    await page.waitForLoadState('networkidle')
    const card = page.locator('a[href^="/media/"]').filter({ hasText: FILM }).first()
    if (await card.count()) {
      await card.scrollIntoViewIfNeeded()
      await card.evaluate((el) => {
        el.style.outline = '4px solid #F68657'
        el.style.outlineOffset = '4px'
        el.style.borderRadius = '8px'
      })
    }
    await page.mouse.move(-10, -10)
    await page.screenshot({ path: `${OUT}p17_carte_${name}.png` })
    console.log(`  → out/p17_carte_${name}.png`)
  }
  await close()
}

/** Plan 20 : ce que contient le stockage du navigateur (aucun jeton). Données pour le visuel. */
async function stockage(browser, password) {
  const { page, mouse, close } = await openContext(browser)
  await login(page, mouse, 'demo-famille', password, { slow: false })
  await page.getByRole('button', { name: PROFILE_A }).click()
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
  const data = await page.evaluate(() => {
    const dump = (s) => Object.fromEntries(Object.keys(s).map((k) => [k, s.getItem(k)]))
    const all = { localStorage: dump(localStorage), sessionStorage: dump(sessionStorage) }
    const jwt = /eyJ[\w-]+\.[\w-]+\.[\w-]+/
    return { ...all, containsJwt: jwt.test(JSON.stringify(all)) }
  })
  writeFileSync(`${OUT}p20_stockage.json`, JSON.stringify(data, null, 2))
  console.log(`  → out/p20_stockage.json (jeton présent : ${data.containsJwt ? 'OUI, à vérifier' : 'non'})`)
  await close()
}

/** Plan 21 : lecture et avance dans le film ; journal des réponses 206 (sans l'adresse, qui contient le ticket). */
async function lecteur(browser, password) {
  const { page, mouse, close } = await openContext(browser, { video: 'p21_lecteur' })
  const responses = []
  page.on('response', (r) => {
    if (!r.url().includes('/stream/')) return
    responses.push({
      status: r.status(),
      range: r.request().headers().range ?? null,
      contentRange: r.headers()['content-range'] ?? null,
      contentLength: r.headers()['content-length'] ?? null,
    })
  })
  await login(page, mouse, 'demo-famille', password, { slow: false })
  await page.getByRole('button', { name: PROFILE_B }).click()
  await page.getByRole('link', { name: 'Catalogue' }).waitFor()
  await openFilm(page, mouse, FILM)
  await mouse.click(page.locator('.detail__actions a.btn--primary'))
  await waitPlaying(page)
  await sleep(3000)
  for (const f of [0.25, 0.6, 0.8]) {
    await mouse.click(page.getByLabel('Position dans la vidéo'), f, 0.5)
    await sleep(3500)
  }
  await close()
  writeFileSync(`${OUT}p21_reponses_flux.json`, JSON.stringify(responses, null, 2))
  console.log(`  → out/p21_reponses_flux.json (${responses.filter((r) => r.status === 206).length} réponses 206)`)
}

/** Séquence 1.4 : démo administrateur. Le téléchargement réel peut durer : la vidéo sera accélérée au montage. */
async function admin(browser, password) {
  const { page, mouse, close } = await openContext(browser, { video: '1-4_demo_admin' })
  await login(page, mouse, 'demo-admin', password)
  await page.getByRole('link', { name: 'Catalogue' }).waitFor() // profil unique : choisi tout seul
  await sleep(1500)
  await mouse.click(page.getByRole('link', { name: 'Administration' }))
  await sleep(1200)

  // Comptes : ajouter un proche.
  await mouse.click(page.getByRole('link', { name: 'Comptes', exact: true }))
  await sleep(1500)
  await mouse.click(page.getByRole('button', { name: 'Créer un compte' }))
  const dialog = page.getByRole('dialog')
  await type(page, mouse, dialog.getByLabel('Identifiant'), NEW_ACCOUNT)
  await type(page, mouse, dialog.getByLabel('Adresse e-mail'), `${NEW_ACCOUNT}@example.test`)
  await type(page, mouse, dialog.getByLabel('Mot de passe'), randomBytes(9).toString('base64url')) // masqué
  await sleep(600)
  await mouse.click(dialog.getByRole('button', { name: 'Créer le compte' }))
  await page.getByText(`Compte « ${NEW_ACCOUNT} » créé.`).waitFor()
  await sleep(2500)

  // Bibliothèque : le dossier déclaré et l'indexation (rien de nouveau à ajouter après un reset).
  await mouse.click(page.getByRole('link', { name: 'Bibliothèque', exact: true }))
  await sleep(2000)
  await mouse.click(page.getByRole('button', { name: 'Lancer l’indexation' }))
  await page.getByText(/Indexation terminée/).waitFor({ timeout: 60_000 })
  await sleep(3000)

  // Acquisition : rappel des droits puis téléchargement de Sintel.
  await mouse.click(page.getByRole('link', { name: 'Acquisition', exact: true }))
  await sleep(2000)
  const download = page.getByRole('button', { name: new RegExp(`^Télécharger ${P2P_TITLE}`) })
  if (!(await download.count())) throw new Error(`Pas de bouton « Télécharger ${P2P_TITLE} » : Sintel est-il déjà dans la bibliothèque ?`)
  await mouse.click(download)
  const rights = page.getByRole('dialog')
  if (await rights.getByRole('checkbox').count()) {
    await sleep(2500) // le temps de lire le rappel
    await mouse.click(rights.getByRole('checkbox'))
    await sleep(800)
    await mouse.click(rights.getByRole('button', { name: 'Accepter et télécharger' }))
  }
  const deadline = Date.now() + 15 * 60_000
  while (Date.now() < deadline) {
    // L'état s'affiche avec un symbole (« ✓ Terminé ») : pas de correspondance exacte.
    if (await page.getByText(/^\W*Terminé$/).count()) break
    if (await page.getByText(/^\W*Échoué$/).count()) throw new Error('Téléchargement « Échoué » : voir README, dépannage P2P.')
    await sleep(1000)
  }
  await sleep(3000)

  // Sintel dans le catalogue.
  await openFilm(page, mouse, P2P_TITLE)
  await sleep(3000)
  await close()
}

// ─── Lancement ──────────────────────────────────────────────────────────────────────────────────────────────

const SCENES = { intro, famille, accueil, cartes, stockage, lecteur, admin }

const wanted = process.argv.slice(2)
const unknown = wanted.filter((name) => !(name in SCENES))
if (unknown.length) {
  console.error(`Scène inconnue : ${unknown.join(', ')}. Scènes : ${Object.keys(SCENES).join(', ')}`)
  process.exit(2)
}
const names = wanted.length ? wanted : Object.keys(SCENES)

mkdirSync(OUT, { recursive: true })
const password = demoPassword()
await renameProfiles(password)
if (names.includes('admin')) await checkSintelAbsent(password)
const browser = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] })
try {
  if (names.includes('famille')) {
    console.log('Préparation (sans vidéo) : Alice regarde le début du film…')
    await prepare(browser, password)
  }
  for (const name of names) {
    console.log(`Scène « ${name} »…`)
    await SCENES[name](browser, password)
  }
  console.log('Terminé. Les fichiers sont dans homeflix/e2e/video/out/.')
} finally {
  await browser.close()
}
