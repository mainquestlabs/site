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
//  icon         optional square image in assets/icons/ (SVG or PNG);
//               leave it out and the card shows the app's first letter instead
//  color        the app's accent: tints its card, glow and letter icon
//  featured     optional: true gives the app the big card at the top
//  shots        optional, for the featured card: one or two phone screenshots
//               (portrait, 393 x 852 or similar) in assets/shots/

export const apps = [
  {
    name: 'Warpmap',
    description: 'Your city as a game map: 3D, missions, turn-by-turn.',
    tag: 'iphone',
    status: 'In development',
    link: 'https://github.com/mainquestlabs/warpmap',
    cta: 'View on GitHub',
    icon: 'assets/icons/warpmap.svg',
    color: '#ff2d78',
    featured: true,
    shots: ['assets/shots/warpmap-drive.webp', 'assets/shots/warpmap-map.webp'],
  },
  {
    name: 'Bill Daddy',
    description: 'Post your bills. Rich strangers swipe right to pay them.',
    tag: 'web',
    link: 'https://bill-daddy-psi.vercel.app',
    cta: 'Open',
    icon: 'assets/icons/bill-daddy.svg',
    color: '#e3b54f',
  },
];
