/*
  What moves on the page. The words stand in words.js, the colours and the movements in style.css,
  the drawings at the end of index.html. Nothing is loaded from anywhere else.
*/
(function () {
  'use strict'

  const find = (selector, inside = document) => inside.querySelector(selector)
  const findAll = (selector, inside = document) => [...inside.querySelectorAll(selector)]
  const isCalm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const wait = (ms) => new Promise((done) => { setTimeout(done, isCalm ? 0 : ms) })

  // ------------------------------------------------------------ Reading words.js

  if (typeof words === 'undefined' || /words\.js/.test(window.typo?.file ?? '')) { explainTypo(); return }

  /** What somebody wrote, without blanks around it. */
  const say = (name) => String(words[name] ?? '').trim()
  /** The same as a list: one thing in each line. */
  const linesOf = (name) => say(name).split('\n').map((line) => line.trim()).filter(Boolean)

  /** Something is wrong with the marks in words.js, so nothing of it could be read. Says in plain words where to look. */
  async function explainTypo() {
    const box = Object.assign(document.createElement('p'), { className: 'oops' })
    const tell = (what) => { box.textContent = `Nearly there! ${what} Then this page is back. (If you can't find the mark on your keyboard, copy this one: \` )` }
    tell('Something is wrong in words.js, probably a missing ` mark. Every text needs one before it and one after it.')
    document.body.replaceChildren(box)
    // On the web the file can be read again and searched. After a double click on your own computer it can't.
    const text = await fetch('words.js').then((answer) => answer.text()).catch(() => '')
    let line = 1
    for (const entry of text.split(/^(?=[ \t]*words\.\w+[ \t]*=)/m)) {
      const [, name, first] = /^\s*words\.(\w+)\s*=\s*(\S?)/.exec(entry) ?? []
      const marks = entry.replace(/^\s*\/\/.*$/gm, '').split('`').length - 1
      const wrong = marks === 0 ? 'has to stand between two ` marks, without any other quotation marks.' : marks > 2 ? 'has a ` too many in it. Please take it out.' : marks === 1 ? `has no \` at its ${first === '`' ? 'end' : 'beginning'}. Put one there.` : entry.includes('${') ? 'has a $ with a { behind it. Please take the { out.' : ''
      if (name && wrong) { tell(`In words.js the text of words.${name}, which begins in line ${line}, ${wrong}`); return }
      line += entry.split('\n').length - 1
    }
  }

  /**
   * For whoever makes the page: with "?check" at the end of the address it says what is missing. Whoever gets the page never
   * sees any of this; a photo that isn't there simply stays away.
   */
  const isChecking = /[?&]check\b/.test(location.search)
  let list = null
  function report(text) {
    if (!isChecking) return
    if (!list) { list = Object.assign(document.createElement('ul'), { className: 'check' }); document.body.prepend(list) }
    list.append(Object.assign(document.createElement('li'), { textContent: text }))
  }

  /** Photos that are still being looked into. The last word waits for them. */
  const searches = []

  /**
   * Whether a photo carries the place where it was taken. The notes of a camera begin with "II*" or "MM", wherever they stand in the
   * file (JPG, PNG and WebP keep them in different places), and the place is a list of its own in them. Some programs write it in words.
   */
  function hasPlace(file) {
    const bytes = new DataView(file)
    const listAt = (start, isLittle) => Array.from({ length: bytes.getUint16(start, isLittle) }, (_, index) => { const at = start + 2 + index * 12; return { kind: bytes.getUint16(at, isLittle), value: bytes.getUint32(at + 8, isLittle) } })
    for (let at = 0; at + 8 < bytes.byteLength; at += 1) {
      const isLittle = bytes.getUint32(at) === 0x49492A00
      if (!isLittle && bytes.getUint32(at) !== 0x4D4D002A) continue
      try {
        const place = listAt(at + bytes.getUint32(at + 4, isLittle), isLittle).find(({ kind }) => kind === 0x8825)
        if (place && listAt(at + place.value, isLittle).some(({ kind }) => kind === 2)) return true
      } catch { /* It only looked like such notes. */ }
    }
    return new TextDecoder('latin1').decode(file).includes('GPSLatitude')
  }

  /** The address of a file in the folder "photos". A "#" or a "?" in its name would end the address too early. */
  const inPhotos = (file) => `photos/${file.replace(/[#?]/g, (sign) => encodeURIComponent(sign))}`

  // ------------------------------------------------------------ The drawings

  /** Puts a drawing from the end of index.html into its place. */
  const place = (name, box) => { box.append(find(`#draw-${name}`).content.cloneNode(true)); return box }
  const SVG = 'http://www.w3.org/2000/svg'
  function draw(tag, attributes = {}, parent = null) {
    const shape = document.createElementNS(SVG, tag)
    for (const [name, value] of Object.entries(attributes)) shape.setAttribute(name, value)
    if (parent) parent.append(shape)
    return shape
  }
  const HEART = 'M0,18C-30,-2 -16,-23 0,-8.4C16,-23 30,-2 0,18Z'

  /** Writes a few words on a drawing, on one line or two, as large as the room allows. */
  function writeOn(picture, text, { x, y, width, height, size, turn = 0 }) {
    const parts = text.split(/\s+/)
    const halves = parts.map((_, index) => [parts.slice(0, index).join(' '), parts.slice(index).join(' ')]).filter(([first]) => first)
    const longest = (lines) => Math.max(...lines.map((line) => line.length))
    const best = halves.sort((a, b) => longest(a) - longest(b) || b[0].length - a[0].length)[0]
    let written = null
    for (const lines of [[text], best].filter(Boolean)) {
      const group = draw('g', { transform: `rotate(${turn} ${x} ${y})` }, picture)
      const rows = lines.map((line) => { const row = draw('text', { 'font-size': 100 }, group); row.textContent = line; return row })
      const widest = Math.max(...rows.map((row) => row.getComputedTextLength()), 1)
      const own = Math.min(size, (width / widest) * 100, height / (rows.length * 0.86))
      if (written && own < written.own * 1.05) { group.remove(); continue }
      written?.group.remove()
      rows.forEach((row, index) => { row.setAttribute('x', x); row.setAttribute('y', y + own * 0.3 + (index - (rows.length - 1) / 2) * own * 0.86); row.setAttribute('font-size', own) })
      written = { group, own }
    }
  }

  // ------------------------------------------------------------ The question

  /** "No" dodges once for each of its lines, but never more often than this: it is a joke, not a trap. */
  const MOST = 6
  const add = (tag, className, text, parent) => { const box = Object.assign(document.createElement(tag), { className, textContent: text }); parent.append(box); return box }

  function setUpStreet() {
    const street = find('.street')
    const [sky, heading, ticket, after] = [find('.sky'), find('h1'), find('.ticket'), find('.after')]
    const [yes, no] = [find('.yes'), find('.no')]
    const hasQuestion = Boolean(say('question'))
    // From here on everything can be measured, and its first movements begin.
    street.classList.remove('is-waiting')

    // The houses go on to the edges of the screen, however wide it is.
    const houses = place('houses', find('.houses'))
    const tile = find('svg', houses)
    for (let wide = 720; wide < Math.max(screen.width, innerWidth) * 1.6 + 720 && houses.children.length < 9; wide += 1440) { houses.append(tile.cloneNode(true)); houses.prepend(tile.cloneNode(true)) }
    const scene = place('scene', find('.scene'))
    const names = [say('name'), say('from')]
    findAll('.cup .words', scene).forEach((cup, index) => {
      const [x, turn] = index ? [354, 2] : [142, -2]
      if (names[index]) writeOn(cup, names[index], { x, y: 246, width: 146, height: 66, size: 62, turn })
      else draw('path', { d: HEART, fill: 'var(--main)', transform: `translate(${x} 247) scale(1.3)` }, cup)
    })

    /** Writes over the roofs, as large as the room allows: the name by hand, then the words one after the other. */
    function write(name, text, from) {
      heading.replaceChildren()
      heading.dir = 'auto'
      heading.style.setProperty('--from', from)
      const comma = /\p{Script=Arabic}/u.test(name) ? '،' : /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(name) ? '，' : ','
      if (name) { add('span', 'whom', name + comma, heading).dir = 'auto'; heading.append(' ') }
      const capital = name ? text : text.charAt(0).toLocaleUpperCase() + text.slice(1)
      capital.split(/\s+/).forEach((word, index) => { add('span', 'word', word, heading).style.setProperty('--n', Math.min(index, 14)); heading.append(' ') })
      // For ears: one sentence, and not a word at a time.
      heading.setAttribute('aria-label', heading.textContent.trim())
      fit()
    }
    function fit() {
      const all = sky.firstElementChild
      const room = sky.clientHeight - Number.parseFloat(getComputedStyle(sky).paddingBottom)
      const isShort = heading.textContent.trim().length < 15
      const largest = (innerWidth < 600 ? 3.3 : 4.2) + (isShort ? 0.7 : 0)
      const fits = () => all.offsetHeight <= room && heading.scrollWidth <= heading.clientWidth + 1
      sky.classList.remove('is-full')
      // Rather a smaller ticket than words that nobody can read.
      for (const share of ticket.hidden ? [1] : [1, 0.9, 0.8, 0.7]) {
        ticket.style.fontSize = `${share}rem`
        for (let size = largest; size >= (share > 0.7 && !ticket.hidden ? 2.3 : 1.2); size -= 0.1) { heading.style.fontSize = `${size}rem`; if (fits()) return }
      }
      sky.classList.add('is-full')
    }

    // ---- The cat looks where something is going on.
    const eyes = find('.eyes', scene)
    const pupils = findAll('.pupil', eyes)
    function look(x, y) {
      const box = eyes.getBoundingClientRect()
      const unit = box.width / 184
      pupils.forEach((pupil, index) => {
        const [dx, dy] = [x - box.left - (92 + (index ? 26 : -26)) * unit, y - box.top - 87 * unit]
        const far = Math.max(Math.hypot(dx, dy), 70 * unit)
        pupil.style.transform = `translate(${((dx / far) * 6).toFixed(1)}px, ${((dy / far) * 5.4).toFixed(1)}px)`
      })
    }

    // ---- "No" dodges, comes home, stands still and is answered.
    const all = linesOf('no')
    const lines = all.length > MOST + 1 ? [...all.slice(0, MOST), all[all.length - 1]] : all.length ? all : ['No']
    let said = 0
    /** Writes on a button, smaller if the words are many: neither of the two may grow over the other. */
    function label(button, text) {
      const box = find('span', button)
      box.textContent = text
      box.dir = 'auto'
      for (let size = 1.5; size >= 0.8; size -= 0.05) {
        box.style.fontSize = `${size}rem`
        if (button.classList.contains('is-out') || (box.scrollWidth <= box.clientWidth && box.scrollHeight <= box.clientHeight)) break
      }
    }
    /** Whoever wants less movement gets a "No" that never moves. */
    const isStill = () => isCalm || said >= lines.length - 1
    /** Where it can land: on the lamp, on the cat, on the cups, over the roofs. Each is the middle of its lower edge. */
    const PERCHES = [
      () => { const box = find('.lamp', scene).getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height * 0.022] },
      () => { const box = find('.cat', scene).getBoundingClientRect(); return [box.left + box.width / 2, box.top + box.height * 0.1] },
      () => { const [one, two] = findAll('.cup', scene).map((cup) => cup.getBoundingClientRect()); return [(one.right + two.left) / 2, one.top + one.height * 0.2] },
      () => { const box = street.getBoundingClientRect(); return [box.left + box.width * 0.72, sky.getBoundingClientRect().bottom + 30] },
    ]
    function dodge(x, y) {
      said += 1
      no.classList.add('is-out')
      label(no, lines[said])
      const place = no.parentElement.getBoundingClientRect()
      const home = [place.left + place.width / 2, place.top + place.height / 2]
      /** Whether the finger is well outside of it there. */
      const isAway = ([toX, toY], width, height) => Math.abs(toX - x) > width / 2 + 24 || Math.abs(toY - y) > height / 2 + 24
      // For its last line it comes home, unless the finger is just there.
      let goal = home
      if (!isStill() || !isAway(home, place.width, place.height)) {
        const [wide, high] = [no.offsetWidth, no.offsetHeight]
        const inside = (value, least, most) => Math.max(least, Math.min(most, value))
        const spots = PERCHES.map((spot) => spot()).map(([toX, toY]) => [inside(toX, wide / 2 + 10, innerWidth - wide / 2 - 10), inside(toY - high / 2, high / 2 + 10, innerHeight - high / 2 - 10)])
        for (let turn = 0; turn < spots.length; turn += 1) { goal = spots[(said - 1 + turn) % spots.length]; if (isAway(goal, wide, high)) break }
      } else {
        no.classList.remove('is-out')
        label(no, lines[said])
      }
      const [dx, dy] = [goal[0] - home[0], goal[1] - home[1]]
      no.style.setProperty('--lean', dx < Number.parseFloat(no.style.getPropertyValue('--dx') || 0) ? '-14deg' : '14deg')
      no.style.setProperty('--dx', `${dx.toFixed(0)}px`)
      no.style.setProperty('--dy', `${dy.toFixed(0)}px`)
      no.classList.remove('is-hopping')
      void no.offsetWidth
      no.classList.add('is-hopping')
      look(...goal)
    }
    find('span', no).addEventListener('animationend', () => no.classList.remove('is-hopping'))

    // A real finger or mouse has a kind. What a keyboard or a voice that reads aloud sends has none, and there "No" works at once.
    let pressed = null
    let isOver = 0
    const isReal = (event) => Boolean(event.pointerType)
    addEventListener('pointerdown', (event) => { clearTimeout(isOver); pressed = event.target.closest?.('button') ?? street }, true)
    for (const over of ['pointerup', 'pointercancel']) addEventListener(over, () => { clearTimeout(isOver); isOver = setTimeout(() => { pressed = null }, 350) }, true)
    no.addEventListener('pointerenter', (event) => { if (event.pointerType === 'mouse' && !isStill()) dodge(event.clientX, event.clientY) })
    no.addEventListener('pointerdown', (event) => { if (isReal(event) && !isStill()) { dodge(event.clientX, event.clientY); pressed = street } })
    /** While "No" jumps away, the finger lets go over something else. That is no answer. A key (detail 0) always is one. */
    const isMeant = (button, event) => event.detail === 0 || pressed === null || pressed === button
    yes.addEventListener('click', (event) => { if (isMeant(yes, event)) answer(true) })
    no.addEventListener('click', (event) => { if (isMeant(no, event)) answer(false) })
    street.addEventListener('pointermove', (event) => { if (event.pointerType === 'mouse') look(event.clientX, event.clientY) })
    // Turning the phone brings it home.
    let last = innerWidth
    addEventListener('resize', () => { if (innerWidth === last) return; last = innerWidth; no.classList.remove('is-out'); no.style.removeProperty('--dx'); no.style.removeProperty('--dy'); label(no, lines[said]); fit() })

    // ---- The answers.
    function throwHearts() {
      const box = add('span', 'hearts', '', street)
      const colours = ['main', 'second', 'main-light', 'second-light', 'third']
      const table = find('.table', scene).getBoundingClientRect()
      for (let n = 0; n < 30; n += 1) {
        const roll = Math.random
        const heart = draw('svg', { viewBox: '-26 -26 52 52' }, box)
        draw('path', { d: HEART, fill: `var(--${colours[n % colours.length]})`, stroke: '#FFFEFA', 'stroke-width': 3, 'stroke-linejoin': 'round' }, heart)
        heart.style.cssText = `left:${(table.left + (0.04 + roll() * 0.8) * table.width).toFixed(0)}px;--size:${(1.3 + roll() * 1.7).toFixed(2)}rem;--long:${(3.4 + roll() * 2.6).toFixed(2)}s;--wait:${(roll() * 2.4).toFixed(2)}s;--drift:${Math.round((roll() - 0.5) * innerWidth * 0.6)}px;--turn:${Math.round((roll() - 0.5) * 50)}deg`
      }
      setTimeout(() => box.remove(), 9000)
    }
    function fillTicket() {
      const [when, where] = [say('date'), say('place')]
      if (!when && !where) return
      ticket.hidden = false
      draw('path', { d: HEART, fill: '#FFFDF6', transform: 'rotate(-8)' }, draw('svg', { viewBox: '-26 -26 52 52' }, find('i', ticket)))
      find('b', ticket).textContent = [names.filter(Boolean).join(' & '), say('forTwo')].filter(Boolean).join(', ')
      find('.when', ticket).textContent = when
      find('.where', ticket).textContent = where
      for (const line of findAll('p > *', ticket)) { line.dir = 'auto'; line.hidden = !line.textContent }
    }
    async function answer(isYes) {
      if (street.classList.contains('is-answered')) return
      street.classList.add('is-answered')
      find('.buttons').inert = true
      heading.animate([{ opacity: 1 }, { opacity: 0 }], { duration: isCalm ? 0 : 260, fill: 'forwards' })
      if (isYes) celebrate(say('hooray') || say('title'), '')
      else {
        street.classList.add('is-no', 'is-lit')
        await wait(600)
        heading.getAnimations().forEach((one) => one.cancel())
        find('.thanks').textContent = say('thanks')
        find('.thanks').hidden = false
        write('', say('okay') || "That's okay.", '.1s')
        document.title = heading.textContent.trim()
        heading.focus({ preventScroll: true })
        await wait(2600)
        offerToSend('sayNo', false)
      }
    }
    /** The lamp goes on: after a "Yes", or at once if nobody is asked. */
    async function celebrate(title, name) {
      street.classList.add('is-answered', 'is-yes', 'is-lit')
      // First the question fades, then the ticket takes its room.
      await wait(hasQuestion ? 300 : 0)
      heading.getAnimations().forEach((one) => one.cancel())
      fillTicket()
      write(name, title, '.55s')
      document.title = heading.textContent.trim()
      heading.focus({ preventScroll: true })
      // The way of the envelope: out of the cat's mouth to where the ticket unfolds.
      const held = find('.held', scene)
      const [from, to] = [held.getBoundingClientRect(), (ticket.hidden ? heading : ticket).getBoundingClientRect()]
      held.style.setProperty('--to-x', `${(to.left + to.width / 2 - from.left - from.width / 2).toFixed(0)}px`)
      held.style.setProperty('--to-y', `${(to.top + to.height / 2 - from.top - from.height * 0.47).toFixed(0)}px`)
      held.classList.add('is-handed')
      await wait(550)
      if (!isCalm) throwHearts()
      await wait(2700)
      openRest()
      offerToSend('sayYes', true)
    }

    // ---- The page itself tells nobody anything. Whoever wants to sends the answer.
    function offerToSend(which, isYes) {
      const [only, send, more] = [find('.only'), find('.send'), find('.more')]
      const text = say(which)
      only.textContent = hasQuestion && text ? say('onlyYou') : ''
      only.hidden = !only.textContent
      send.textContent = say('send')
      send.hidden = !hasQuestion || !text
      send.addEventListener('click', async () => {
        if (navigator.share) { try { await navigator.share({ text }); return } catch (error) { if (error.name === 'AbortError') return } }
        only.hidden = false
        only.textContent = (await copy(text)) ? say('copied') : `"${text}"`
      })
      const next = isYes ? find('section:not([hidden])') : null
      more.textContent = say('thereIsMore')
      more.hidden = !next
      more.addEventListener('click', () => next.scrollIntoView({ block: 'start' }))
      after.classList.toggle('has-one', send.hidden || more.hidden)
      after.hidden = send.hidden && more.hidden
    }
    async function copy(text) {
      try { await navigator.clipboard.writeText(text); return true } catch { /* Not every browser lets a page do that. */ }
      const field = Object.assign(document.createElement('textarea'), { value: text })
      field.style.cssText = 'position:fixed;top:0;opacity:0'
      document.body.append(field)
      field.select()
      const isDone = document.execCommand('copy')
      field.remove()
      return isDone
    }

    label(yes, say('yes') || 'Yes')
    label(no, lines[0])
    if (hasQuestion) write(say('name'), say('question'), '1.1s')
    else { find('.buttons').hidden = true; wait(1500).then(() => celebrate(say('title'), say('name'))) }
  }

  // ------------------------------------------------------------ The jar

  function setUpJar() {
    const reasons = linesOf('reasons')
    const scene = find('.reasons')
    if (!reasons.length) { scene.remove(); return }
    const [note, jar, hint] = [find('.note', scene), find('.jar', scene), find('.hint', scene)]
    const [text, count] = [find('p', note), find('small', note)]
    place('jar', jar)
    writeOn(find('.words', jar), reasons.length > 1 ? `${reasons.length} ${say('onTheJar')}`.trim() : say('onTheJar'), { x: 170, y: 283, width: 246, height: 88, size: 72, turn: -3 })
    // The hearts lie in it from the bottom to the top.
    const hearts = findAll('.one', jar)
    /** Before the first tap the note says what to do. */
    function begin() {
      hearts.forEach((heart) => heart.classList.remove('is-out'))
      text.textContent = say('tapTheJar')
      count.textContent = ''
      hint.textContent = ''
      note.classList.add('is-first')
    }
    begin()
    jar.setAttribute('aria-label', say('tapTheJar'))
    let taken = 0

    async function fly() {
      if (isCalm) return
      const [from, to, home] = [jar, note, scene].map((one) => one.getBoundingClientRect())
      const heart = draw('svg', { class: 'fly', viewBox: '-26 -26 52 52' }, scene)
      draw('path', { d: HEART, stroke: '#FFFEFA', 'stroke-width': 4, 'stroke-linejoin': 'round' }, heart)
      Object.assign(heart.style, { left: `${from.left + from.width / 2 - home.left - 27}px`, top: `${from.top + from.height * 0.12 - home.top - 27}px` })
      const up = to.top + to.height / 2 - from.top - from.height * 0.12
      await heart.animate([
        { transform: 'scale(.3)', opacity: 0 }, { transform: `translate(-34px, ${up * 0.45}px) rotate(-16deg) scale(1)`, opacity: 1, offset: 0.45 }, { transform: `translate(0, ${up}px) scale(2.6)`, opacity: 0 },
      ], { duration: 620, easing: 'cubic-bezier(.3, .6, .4, 1)' }).finished
      heart.remove()
    }
    let isBusy = false
    jar.addEventListener('click', async () => {
      if (isBusy) return
      isBusy = true
      jar.classList.remove('is-shaken')
      void jar.offsetWidth
      jar.classList.add('is-shaken')
      if (taken > reasons.length) {
        taken = 0
        begin()
        isBusy = false
        return
      }
      const isLast = taken === reasons.length
      if (!isLast) await fly()
      taken += 1
      const left = Math.max(0, Math.round(hearts.length * (1 - taken / reasons.length)))
      hearts.forEach((heart, index) => heart.classList.toggle('is-out', index >= left))
      text.textContent = isLast ? say('thatWasAll') : reasons[taken - 1]
      text.dir = 'auto'
      count.textContent = isLast || reasons.length === 1 ? '' : `${taken} / ${reasons.length}`
      hint.textContent = isLast ? say('putThemBack') : ''
      note.classList.remove('is-first', 'is-new')
      note.classList.toggle('is-even', taken % 2 === 0)
      void note.offsetWidth
      note.classList.add('is-new')
      isBusy = false
    })
  }

  // ------------------------------------------------------------ The photos

  const photosOf = () => linesOf('photos').map((line) => { const [file, ...under] = line.split('|'); return { file: file.trim(), under: under.join('|').trim() } })

  function setUpPhotos() {
    const scene = find('.photos')
    const photos = photosOf()
    const turns = [-3.5, 2.8, -1.8, 3.4]
    // On a phone one photo hangs on each string, on a wide screen as many as fit.
    const perString = Math.max(1, Math.min(3, Math.floor(innerWidth / 330)))
    for (let first = 0; first < photos.length; first += perString) {
      const line = Object.assign(document.createElement('div'), { className: 'line' })
      const string = draw('svg', { viewBox: '0 0 100 48', preserveAspectRatio: 'none', 'aria-hidden': 'true' }, line)
      draw('path', { d: 'M0,3Q50,45 100,3', 'vector-effect': 'non-scaling-stroke' }, string)
      photos.slice(first, first + perString).forEach(({ file, under }, index, all) => {
        const photo = Object.assign(document.createElement('figure'), { className: 'photo' })
        // It hangs where the string is at this place.
        const at = (index + 0.5) / all.length
        photo.style.cssText = `--turn:${turns[(first + index) % turns.length]}deg;--hang:${(4 * 21 * at * (1 - at) + 3).toFixed(0)}px`
        const picture = Object.assign(document.createElement('img'), { src: inPhotos(file), alt: under ? '' : 'A photo', decoding: 'async' })
        picture.addEventListener('error', () => {
          photo.remove()
          if (!find('.photo', line)) line.remove()
          if (!find('.photo', scene)) scene.hidden = true
        })
        const words = Object.assign(document.createElement('figcaption'), { textContent: under, dir: 'auto' })
        photo.append(picture, words)
        line.append(photo)
      })
      scene.append(line)
    }
    scene.hidden = !photos.length
  }

  // ------------------------------------------------------------ The letter

  function setUpLetter() {
    const scene = find('.post')
    const [holder, letter, envelope, hint, end] = [find('.holder'), find('.letter'), find('.envelope'), find('.hint', scene), find('.end')]
    if (!say('letter')) { scene.remove(); return }
    place('envelope', envelope)
    writeOn(find('.words', envelope), `${say('onTheEnvelope')} ${say('name')}`.trim(), { x: 240, y: 262, width: 330, height: 74, size: 62, turn: -3 })
    for (const part of say('letter').split(/\n\s*\n/)) letter.append(Object.assign(document.createElement('p'), { textContent: part.trim(), dir: 'auto' }))
    if (say('from')) letter.append(Object.assign(document.createElement('p'), { className: 'signed', textContent: say('from'), dir: 'auto' }))
    hint.textContent = say('tapTheEnvelope')
    envelope.setAttribute('aria-label', say('tapTheEnvelope'))
    find('a', end).textContent = say('onceMore')
    // From the start: the page as if it were opened for the first time.
    find('a', end).addEventListener('click', (event) => { event.preventDefault(); scrollTo(0, 0); location.reload() })

    envelope.addEventListener('click', async () => {
      if (scene.classList.contains('is-open')) return
      hint.textContent = ''
      scene.classList.add('is-opening')
      await wait(850)
      holder.hidden = false
      scene.classList.replace('is-opening', 'is-open')
      envelope.disabled = true
      scrollTo({ top: holder.getBoundingClientRect().top + scrollY - 14 })
      // The envelope slides down and leaves the letter behind.
      if (!isCalm) {
        const inside = -Number.parseFloat(getComputedStyle(holder).marginBottom)
        await holder.animate([{ height: `${inside}px` }, { height: `${holder.offsetHeight}px` }], { duration: Math.min(3200, 1300 + holder.offsetHeight), easing: 'cubic-bezier(.45, 0, .3, 1)' }).finished
      }
      letter.focus({ preventScroll: true })
      end.hidden = false
    })
  }

  // ------------------------------------------------------------ The song

  function setUpSong() {
    if (!say('song')) return
    const button = find('.song')
    const song = new Audio(inPhotos(say('song')))
    song.loop = true
    song.preload = 'none'
    const show = () => { button.textContent = song.paused ? '♪' : '❚❚'; button.setAttribute('aria-label', song.paused ? 'Play the song' : 'Stop the song') }
    song.addEventListener('play', show)
    song.addEventListener('pause', show)
    button.addEventListener('click', () => { if (song.paused) song.play().catch(() => { button.hidden = true }); else song.pause() })
    show()
    button.hidden = false
  }

  // ------------------------------------------------------------ And now everything

  /** All that whoever makes the page should know before sending it. The photos are looked into at once and not only after a "Yes". */
  function lookThrough() {
    for (const name of ['name', 'from', 'letter', 'reasons']) if (!say(name)) report(`words.${name} is empty.`)
    if (say('name') !== 'Sam') for (const [name, ours] of [['letter', 'Dear Sam'], ['place', 'Table 9'], ['reasons', 'dance with the dishwasher'], ['photos', 'table-nine.svg']]) if (say(name).includes(ours)) report(`words.${name} still has the words of the example.`)
    for (const name of ['name', 'from', 'question', 'place', 'reasons', 'letter']) {
      const [found] = /[\w.+-]{1,64}@[\w-]+\.\w+|[+(]*(?:\d[ ()-]{0,2}){9,}/.exec(say(name)) ?? []
      if (found) report(`words.${name}: "${found.trim()}" looks like a phone number or an e-mail address, and everybody can read it.`)
    }
    for (const { file } of photosOf()) {
      searches.push(new Promise((done) => {
        const picture = new Image()
        picture.onload = done
        picture.onerror = () => {
          report(/\.hei[cf]$/i.test(file) ? `"${file}": most browsers can't show photos of this kind. Save it as JPG and upload that.` : `"${file}" is not in the folder "photos", or its name is written differently there. Capital letters and the ending have to be the same.`)
          done()
        }
        picture.src = inPhotos(file)
      }))
      searches.push(fetch(inPhotos(file)).then((answer) => (answer.ok ? answer.arrayBuffer() : new ArrayBuffer(0))).then((photo) => { if (hasPlace(photo)) report(`"${file}" carries the place where it was taken, and everybody can read it. GitHub keeps old files, so the sure way is: delete this repository, make a new copy, and upload a screenshot of the photo instead.`) }).catch(() => {}))
    }
    if (say('song')) {
      searches.push(new Promise((done) => {
        const song = new Audio()
        song.preload = 'metadata'
        song.onloadedmetadata = done
        song.onerror = () => { report(`The song "${say('song')}" is not in the folder "photos", or its name is written differently there.`); done() }
        song.src = inPhotos(say('song'))
      }))
    }
    const after = (ms) => new Promise((done) => { setTimeout(done, ms) })
    Promise.all([Promise.race([Promise.all(searches).then(() => true), after(20000)]), after(4000)]).then(([isDone]) => report(!isDone ? 'Not everything could be looked at yet, because the connection is slow. Please load this page once more.' : list ? 'Everything else is there.' : 'Everything is there. Take "?check" off the address and send it.'))
  }

  /** What comes after the "Yes". It moves only when somebody gets there. */
  function openRest() {
    const setUps = { reasons: setUpJar, photos: setUpPhotos, letter: setUpLetter }
    for (const scene of findAll('section')) scene.hidden = false
    for (const setUp of Object.values(setUps)) setUp()
    setUpSong()
    find('.made')?.removeAttribute('hidden')
    const watcher = new IntersectionObserver((all) => { for (const { target, isIntersecting } of all) if (isIntersecting) { target.classList.remove('is-below'); watcher.unobserve(target) } }, { rootMargin: '0px 0px -22% 0px' })
    for (const scene of findAll('section')) if (!scene.hidden) { scene.classList.add('is-below'); watcher.observe(scene) }
  }

  const looks = { midnight: 'midnight', cocoa: 'cocoa' }
  document.documentElement.dataset.look = looks[say('colours').toLowerCase()] ?? 'rose'
  document.title = say('question') ? [say('name'), say('question')].filter(Boolean).join(', ') : `${say('title')} ${say('name')}`.trim()
  if (say('language')) document.documentElement.lang = say('language')
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual'

  // The letters have to be there before the words are measured. But nobody waits for them longer than a second.
  const fonts = document.fonts ? Promise.all([document.fonts.load('800 60px Flags', 'a'), document.fonts.load('700 60px Hand', 'a')]).catch(() => {}) : Promise.resolve()
  const isSeen = new Promise((done) => { if (!document.hidden) done(); else document.addEventListener('visibilitychange', () => { if (!document.hidden) done() }) })
  Promise.all([Promise.race([fonts, new Promise((done) => { setTimeout(done, 1000) })]), isSeen]).then(() => {
    setUpStreet()
    if (isChecking) lookThrough()
  })
})()
