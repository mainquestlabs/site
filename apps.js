// ─────────────────────────────────────────────────────────────
//  THE APP LIST. This is the only file to touch to add an app.
//  Copy one entry, paste it where you want it, change the values.
// ─────────────────────────────────────────────────────────────
//
//  name         shown on the card
//  description  one short line
//  tag          'iphone' | 'web' | 'soon'   (iPhone app / Web app / Coming soon)
//  status       optional note shown after the tag, e.g. 'In development'
//  link         where the card goes; leave '' while there is nothing to open yet
//  cta          optional button text (default: 'Open')
//  more         optional, for the featured card: extra buttons beside the main one, as { cta, link, name }
//  icon         optional square image in assets/icons/ (SVG or PNG);
//               leave it out and the card shows the app's first letter instead
//  color        the app's accent: tints its card, glow and letter icon
//  started      optional 'YYYY-MM': puts the app on "The trail so far"
//  milestone    optional line shown next to it on the trail
//  featured     optional: true gives the app the big card at the top
//  shot         optional, for the smaller cards: one phone screenshot shown in the card
//  shots        optional, for the featured card: one or two phone screenshots
//               (portrait, 393 x 852 or similar) in assets/shots/
//  story        optional, for the featured app: the steps of its "up close"
//               section, each with a title, a line of text and a screenshot

export const apps = [
  {
    name: 'Warpmap',
    description: 'Your city as a game map: 3D, missions, turn-by-turn.',
    tag: 'iphone',
    status: 'In development',
    link: 'https://github.com/mainquestlabs/warpmap',
    cta: 'View on GitHub',
    more: [{ cta: 'Open App', link: 'https://warpmap.vercel.app/', name: 'Warpmap web app' }],
    icon: 'assets/icons/warpmap.svg',
    color: '#ff2d78',
    started: '2026-12',
    milestone: 'First demo drive, through the streets of Miami Beach.',
    featured: true,
    shots: ['assets/shots/warpmap-drive.webp', 'assets/shots/warpmap-map.webp'],
    story: [
      {
        title: 'Your city, in 3D.',
        text: 'The map swoops down from above and tilts into a world of tall buildings. Light glass by day, dark glass at night.',
        shot: 'assets/shots/warpmap-map.webp',
      },
      {
        title: 'Every shop is a blip.',
        text: 'Food, gas, groceries, pharmacies and more come straight from the map, as round icons with a count for each.',
        shot: 'assets/shots/warpmap-places.webp',
      },
      {
        title: 'Errands become missions.',
        text: 'Tap any place for the drive time and a demo drive, or turn it into a mission that waits on the map.',
        shot: 'assets/shots/warpmap-place.webp',
      },
      {
        title: 'Turn by turn, game style.',
        text: 'A guidance banner with the next turn, your speed and your arrival time, and a summary when you get there.',
        shot: 'assets/shots/warpmap-drive.webp',
      },
    ],
  },
  {
    name: 'Bill Daddy',
    description: 'Post your bills. Rich strangers swipe right to pay them.',
    tag: 'web',
    link: 'https://bill-daddy-psi.vercel.app',
    cta: 'Open',
    icon: 'assets/icons/bill-daddy.svg',
    shot: 'assets/shots/bill-daddy.webp',
    color: '#e3b54f',
    started: '2026-10',
    milestone: 'Goes live on the web.',
  },
  {
    name: 'Kanto',
    description: 'Coming to Athens: small everyday jobs, done by people in your neighbourhood.',
    tag: 'soon',
    status: 'Waitlist open',
    link: 'https://kanto-sand.vercel.app/en',
    cta: 'Join the waitlist',
    icon: 'assets/icons/kanto.svg',
    shot: 'assets/shots/kanto.webp',
    color: '#f26b2e',
    started: '2026-09',
    milestone: 'The waitlist opens in Athens.',
  },
];

// Studio moments that are not an app launch, shown on the trail with the apps.
export const studio = [
  { started: '2026-12', name: 'Main Quest Labs', milestone: 'The studio gets a home: this site.' },
];
