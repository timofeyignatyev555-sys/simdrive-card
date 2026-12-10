// catalog-source.mjs: the hand-curated half of showroom/catalog.json.
// tools/build-catalog.mjs merges this with live store data (prices, DOF spec tables, image lists).
//
// Media refs:
//   cdn:<file>               store CDN file  https://cdn.shopify.com/s/files/1/0809/4095/7912/files/<file>
//   product:<handle>#<i>     image i (0-based) of a store product, as the Storefront API lists them
//   raw:<path>               a file from the VRX marketing library (VRX's written permission covers it)
//   lib:<path>               any other local file (absolute path)
// Every spec needs a source. Copy rules: plain short words, no em or en dashes, never "maker".
// NEVER add: DOF Pro max user weight, VRX lead time weeks, VRX install days, VRX warranty years,
// anything about VRX's plans or finances, or any VRX price number (estimates live in _private/).

export const UPDATED = '2026-12-09';
export const STORE = 'https://simdriveperformance.com';
export const VRX_RAW = 'C:/Users/timof/Documents/Codex/2026-09-08/whi/work/vrx-marketing/Marketing/';

const S = (label, value, source) => ({ label, value, source });
const P = (h) => `store:/products/${h}`;

// Source tags
const VR = 'store:/pages/vrx-racing (read 2026-12-09)';
const VRR = 'store:/pages/vrx-race-room (read 2026-12-09)';
const VLIST = 'VRX 2024 product list (configuration contents only)';
const DOF_H3 = P('dof-reality-h3-3-axis-motion-platform') + ' (Delivery and setup, Will it fit, Warranty and returns; read 2026-12-09)';
const DOF_P3 = P('dof-reality-p3e-3-axis-pro-motion-platform') + ' (Games, platforms and compatibility)';
const NLR_SHIP = P('ferrari-bundle') + ' (product page shipping block, read 2026-12-09)';

const QUOTE_VRX = `${STORE}/pages/vrx-racing#quote`;
const QUOTE_ROOM = `${STORE}/pages/vrx-race-room#quote`;
const TYPICAL = 'Typical configuration, confirmed in your quote';

// ---------------------------------------------------------------- VRX
const vrx = {
  id: 'vrx', name: 'VRX', status: 'live', order: 1,
  logo: { light: 'raw:Logos/VRX_ChromeLogo_ForLightBKGD.png', dark: 'raw:Logos/VRX_ChromeLogo_ForDarkBKGD.png' },
  tagline: 'Commercial motion simulators, built to order by VRX since 1999.',
  about: 'Open-sided iMotion simulators on four D-BOX actuators, sold as single stations or as linked RaceRoom venues. Installed at The Rec Room in Toronto and Burnaby.',
  aboutSource: `${VR}; ${VRR}`,
  storeUrl: `${STORE}/pages/vrx`,
  disclaimer: 'VRX Simulators is a brand of VRX Ventures Ltd. Configurations, pricing, lead times, freight, installation, licensing and warranty are confirmed in writing with each SimDrive Performance quote; nothing pictured is included unless it is written into that quote.',
  cover: { from: 'cdn:vrx2-raceroom-venue-0088-1400.webp', fit: 'cover', alt: 'Inside a VRX RaceRoom at The Rec Room: stations, spectator screens and the attendant rack' },
  models: [
    {
      id: 'imotion', name: 'iMotion', fullName: 'VRX iMotion racing simulator', series: 'iMotion',
      line: 'Four D-BOX actuators move the whole simulator. Built to order.',
      use: ['venue', 'home'], commercial: 'yes', tags: ['Quote only'],
      price: { mode: 'quote', estimate: 'imotion-entry', estimateLabel: 'Estimated from' },
      tile: { from: 'cdn:vrx2-turn-front-1800.webp', fit: 'contain', alt: 'VRX iMotion, front three-quarter view.' },
      media: [
        { from: 'cdn:vrx2-turn-front-1800.webp', fit: 'contain', alt: 'VRX iMotion, front three-quarter view.' },
        { type: 'video', from: 'cdn:vrx3-imotion-loop-hero.mp4', poster: 'cdn:vrx3-imotion-poster-hero.webp', caption: 'Heave, pitch and roll from four D-BOX actuators', alt: 'VRX iMotion moving on its four actuators.' },
        { from: 'cdn:vrx2-turn-side-1800.webp', fit: 'contain', alt: 'VRX iMotion in the VRX wrap, side profile.' },
        { from: 'cdn:vrx2-turn-rear-1800.webp', fit: 'contain', alt: 'VRX iMotion with a single display, rear three-quarter view.' },
        { from: 'cdn:vrx3-imotion-side-view-chassis-2000.webp', fit: 'contain', alt: 'Side view of the iMotion: black Sparco bucket seat, steering column, pedal frame and steel base.' },
        { type: 'video', from: 'cdn:vrx3-imotion-loop-motion.mp4', poster: 'cdn:vrx3-imotion-poster-motion.webp', caption: 'Motion at every corner', alt: 'Close view of the iMotion base moving.' },
        { from: 'cdn:vrx3-imotion-driver-triple-display-2000.webp', fit: 'cover', alt: 'Driver seen from behind holding a racing wheel in front of a wall of large displays.' },
        { from: 'cdn:vrx3-imotion-wheel-rim-close-2000.webp', fit: 'cover', alt: 'Close-up of a leather-rimmed racing steering wheel with a button panel and a light bar at the top.' },
        { from: 'cdn:vrx3-imotion-pedals-perforated-2000.webp', fit: 'cover', alt: 'Close-up of three metal racing pedals with perforated plates.' },
        { from: 'cdn:vrx3-imotion-seat-overhead-white-2000.webp', fit: 'cover', alt: 'Overhead view of a black bucket seat with a racing wheel and a joystick on a white floor.' },
        { from: 'cdn:vrx3-imotion-vr-driver-sparco-1370.webp', fit: 'contain', alt: 'Smiling driver wearing a VR headset and holding a steering wheel in a black bucket seat.' },
        { from: 'cdn:vrx3-imotion-triple-screen-porsche-wheel-1709.webp', fit: 'contain', alt: 'iMotion from the front left: black bucket seat, a round racing wheel, a pole frame and three curved displays.' },
        { type: 'video', from: 'cdn:vrx3-imotion-loop-addons.mp4', poster: 'cdn:vrx3-imotion-poster-addons.webp', caption: 'Add-ons: flight controls, seats and shifters', alt: 'iMotion add-ons shown one after another.' },
        { from: 'cdn:vrx3-imotion-flight-addon-front-three-quarter-2000.webp', fit: 'contain', caption: 'Option: flight add-on', alt: 'iMotion with the flight add-on from the front three-quarter: black bucket seat, red body panels with green and white stripes, wheel and a curved display on a pole.' },
        { from: 'cdn:vrx3-imotion-shifter-and-flight-2000.webp', fit: 'contain', caption: 'Option: shifter and flight', alt: 'iMotion with a black bucket seat, a gear shifter and flight controls beside the wheel, and three displays.' },
        { from: 'cdn:vrx3-imotion-dimensions-footprint-diagram-1530.webp', fit: 'contain', caption: 'VRX footprint drawings', alt: 'Top-view outline drawings of the iMotion footprint with measurements in inches.' },
      ],
      variants: [
        { id: 'entry', name: 'Entry', estimate: 'imotion-entry', line: '1.5 in actuators. Fanatec ClubSport DD+ with GT rim and paddles. Fanatec ClubSport V3 pedals. Performance PC. Single 49 in ultrawide display.', note: TYPICAL, storeUrl: QUOTE_VRX, source: `${VLIST}; ${VR}` },
        { id: 'mid', name: 'Mid', estimate: 'imotion-mid', line: '1.5 in actuators. Simucube PRO steering with GT rim. Fanatec ClubSport V3 pedals. Triple 55 in displays.', note: TYPICAL, storeUrl: QUOTE_VRX, source: `${VLIST}; ${VR}` },
        { id: 'high-end', name: 'High-End', estimate: 'imotion-high-end', line: '6 in actuators. Simucube Ultimate with GT rim. Tilton hydraulic pedals. Triple 55 in displays with VR. BDH active shifter.', note: TYPICAL, storeUrl: QUOTE_VRX, source: `${VLIST}; ${VR}` },
      ],
      specs: {
        space: [
          S('Single 55 in 4K', 'W 50 x L 100 x H 58 in (4 ft 2 in x 8 ft 4 in x 4 ft 10 in; 1.27 x 2.54 x 1.47 m)', VR + '; VRX footprint note'),
          S('49 in ultrawide', 'W 57 x L 80 x H 50 in (4 ft 9 in x 6 ft 8 in x 4 ft 2 in; 1.45 x 2.03 x 1.27 m)', VR + '; VRX footprint note'),
          S('Triple 32 in', 'W 70 x L 80 x H 50 in (5 ft 10 in x 6 ft 8 in x 4 ft 2 in; 1.78 x 2.03 x 1.27 m)', VR + '; VRX footprint note'),
          S('Triple 55 in 4K', 'W 95 x L 100 x H 58 in (7 ft 11 in x 8 ft 4 in x 4 ft 10 in; 2.41 x 2.54 x 1.47 m)', VR + '; VRX footprint note'),
          S('Getting in', 'Open-sided: step in from either side, no bars to climb over', VR),
        ],
        power: [
          S('Per simulator', 'Up to about 15 A at 120 V at peak', VR),
          S('Circuit for your room', null, VR + ' (VRX confirms the circuit in the official quote)'),
        ],
        network: [
          S('PC', 'Included, matched to the displays you choose', VR),
        ],
        motion: [
          S('System', 'Four D-BOX actuators, one at each corner. The whole simulator moves with the driver.', VR),
          S('Axes', 'Heave, pitch and roll', VR),
          S('Travel', '1.5 in for road racing (the venue standard), 3 in for road and off-road, 6 in for road, off-road and flight', VR),
        ],
        controls: [
          S('Steering', 'Direct drive in three tiers, from Fanatec to Simucube. GT, NASCAR, F1 or wireless rims on a quick release.', VR),
          S('Pedals', 'Fanatec ClubSport V3 with a load-cell brake as standard. Tilton hydraulic three-pedal sets as an option.', VR),
          S('Seat', 'Sparco, in fabric or vinyl. Reclining Chrono as standard, or a fixed-back bucket up to an FIA carbon shell.', VR),
          S('Displays', 'Single 55 in 4K, 49 in ultrawide, triple 32 in, triple 55 in 4K, or a Pimax or HTC Vive Pro headset', VR),
          S('Options', 'Flight add-on (joystick and throttle), Sparco Chrono seat upgrade, H-pattern shifter, mobile event platform, NASCAR spec. Compatibility is confirmed with each order.', VR),
        ],
        software: [
          S('Venue licenses', 'iRacing commercial licenses (renewed yearly after the first year) or Assetto Corsa lifetime licenses with venue management', VRR),
          S('Flight', 'Flight and racing software package with the flight add-on', VR),
        ],
        included: [
          S('Chassis', 'Aircraft-grade aluminum and stainless steel, powder-coated matte black, assembled in North America', VR),
          S('Entry level', `1.5 in actuators, Fanatec ClubSport DD+ with GT rim and paddles, Fanatec ClubSport V3 pedals, performance PC, single 49 in ultrawide display. ${TYPICAL}.`, VLIST),
          S('Mid level', `1.5 in actuators, Simucube PRO steering with GT rim, Fanatec ClubSport V3 pedals, triple 55 in displays. ${TYPICAL}.`, VLIST),
          S('High-End level', `6 in actuators, Simucube Ultimate with GT rim, Tilton hydraulic pedals, triple 55 in displays, VR integration, BDH active shifter. ${TYPICAL}.`, VLIST),
          S('Upgrades', '3 in or 6 in actuators, 5DOF base, mobile platform, seats, wheels, pedals and displays', VLIST),
          S('Not included', 'Nothing pictured is included unless it is written into your quote', VR),
        ],
        delivery: [
          S('Delivery', 'SimDrive configures it with VRX, delivers with duties paid, and stays your point of contact', VR),
          S('Freight, installation, training and warranty', null, VR + ' (confirmed in the official quote)'),
          S('Built by', 'VRX, to order, since 1999', VR),
        ],
      },
      storeUrl: `${STORE}/pages/vrx-racing`, quoteUrl: QUOTE_VRX,
      source: `${VR}; ${VLIST}`,
    },
    {
      id: 'raceroom-1', name: 'RaceRoom Level 1', fullName: 'VRX RaceRoom Level 1, two stations', series: 'RaceRoom',
      line: 'Two linked iMotion stations, ready to open.',
      use: ['venue'], commercial: 'yes', tags: ['Quote only'],
      price: { mode: 'quote' },
      tile: { from: 'cdn:vrx2-raceroom-4-white-1800.webp', fit: 'contain', alt: 'Two-station VRX RaceRoom built for The Rec Room, with fencing, attendant station and leaderboard' },
      media: [
        { from: 'cdn:vrx2-raceroom-4-white-1800.webp', fit: 'contain', caption: 'Two-station room, built for The Rec Room', alt: 'Two-station VRX RaceRoom built for The Rec Room, with fencing, attendant station and leaderboard' },
        { from: 'cdn:vrx2-raceroom-racing-5357-1800.webp', fit: 'cover', caption: 'Two stations racing', alt: 'Two drivers racing in a two-station VRX RaceRoom, results on the leaderboard above' },
        { from: 'cdn:vrx2-raceroom-admin-r2-1800.webp', fit: 'cover', caption: 'Administrator station', alt: 'VRX RaceRoom administrator station' },
        { from: 'cdn:vrx2-raceroom-plate-1800.webp', fit: 'cover', caption: 'RaceRoom plate', alt: 'VRX RaceRoom plate on the attendant station' },
        { from: 'cdn:vrx2-raceroom-level1-1800.webp', fit: 'cover', caption: 'Level 1 layout (rendering)', alt: 'VRX RaceRoom Level 1, two stations with fencing and backdrop (VRX rendering)' },
        { from: 'cdn:vrx2-raceroom-rec-1-1800.webp', fit: 'cover', caption: 'The Rec Room, Burnaby', alt: 'VRX RaceRoom at The Rec Room, Burnaby' },
        { from: 'cdn:vrx2-raceroom-rec-2-1181.webp', fit: 'cover', caption: 'Spectator displays, The Rec Room', alt: 'Spectator displays above the stations at The Rec Room, Burnaby' },
        { from: 'cdn:vrx2-raceroom-rec-3-1800.webp', fit: 'cover', caption: 'Guests racing, The Rec Room', alt: 'Guests racing in a VRX RaceRoom at The Rec Room, Burnaby' },
      ],
      variants: [],
      specs: {
        space: [
          S('Room layout', null, VRR + ' (planned on your floor plan before VRX quotes)'),
          S('Site plan', 'Floor area and ceiling height, station footprint, spectator space, entry and exit paths are collected before VRX quotes the room', VRR),
        ],
        power: [
          S('Per station', 'Up to about 15 A at 120 V at peak', VRR),
          S('Attendant station', '8.5 A', VRR),
          S('Circuits', null, VRR + ' (VRX confirms the circuits for your site in the quote)'),
        ],
        network: [
          S('Wired network', 'For the RaceRoom server, the attendant tablet and leaderboards', VRR),
          S('Server', 'RaceRoom server and software for linked races', VRR),
          S('PC', 'One per station, with sound', VRR),
        ],
        motion: [
          S('Per station', '1.5 in D-BOX motion', VRR),
          S('Upgrades', '3 in or 6 in D-BOX motion', VRR),
        ],
        controls: [
          S('Per station', 'Direct-drive steering with a GT-style wheel, three-pedal set, racing seat', VRR),
          S('Displays', '65 in 4K per station', VRR),
          S('Options', 'Leaderboard and spectator screens', VRR),
        ],
        software: [
          S('Licenses', 'iRacing commercial licenses (2 stations, 1 admin), or Assetto Corsa lifetime licenses with venue management', VRR),
          S('License terms', 'iRacing renews yearly after the first year. Assetto Corsa is lifetime with yearly venue management. Every station, spectator screen and admin station needs its own license; the first year is included with the room.', VRR),
        ],
        included: [
          S('Stations', '2 iMotion', VRR),
          S('Room', 'Attendant tablet with management software; containment fencing and a branded backdrop as specified', VRR),
          S('Spares', 'Motion actuator, steering and pedal system, PC', VRR),
        ],
        delivery: [
          S('Freight, installation and training', null, VRR + ' (quoted for your location)'),
          S('Schedule', 'Lead time and installation are scheduled from your opening date', VRR),
        ],
      },
      storeUrl: `${STORE}/pages/vrx-race-room`, quoteUrl: QUOTE_ROOM,
      source: VRR,
    },
    {
      id: 'raceroom-2', name: 'RaceRoom Level 2', fullName: 'VRX RaceRoom Level 2, four stations', series: 'RaceRoom',
      line: 'Four linked iMotion stations: a dedicated racing room.',
      use: ['venue'], commercial: 'yes', tags: ['Quote only'],
      price: { mode: 'quote' },
      tile: { from: 'cdn:vrx2-raceroom-level2-1775.webp', fit: 'contain', alt: 'VRX RaceRoom Level 2, four stations with fencing and backdrop (VRX rendering)' },
      media: [
        { from: 'cdn:vrx2-raceroom-level2-1775.webp', fit: 'contain', caption: 'Level 2, four stations (rendering)', alt: 'VRX RaceRoom Level 2, four stations with fencing and backdrop (VRX rendering)' },
        { from: 'cdn:vrx2-cinemacon-1400.webp', fit: 'cover', caption: 'Four linked stations, CinemaCon 2019', alt: 'Four linked VRX stations for myCinema at CinemaCon 2019' },
        { from: 'cdn:vrx2-raceroom-venue-0088-1400.webp', fit: 'cover', caption: 'Inside a Rec Room', alt: 'Inside a VRX RaceRoom at The Rec Room: stations, spectator screens and the attendant rack' },
        { from: 'cdn:vrx2-raceroom-venue-0094-1400.webp', fit: 'cover', caption: 'A room on the venue floor', alt: 'A VRX RaceRoom enclosure on the floor of The Rec Room' },
        { from: 'cdn:vrx2-raceroom-venue-2826-1800.webp', fit: 'cover', caption: 'Among the arcade games', alt: 'A VRX RaceRoom among the arcade games at The Rec Room' },
      ],
      variants: [],
      specs: {
        space: [
          S('Room layout', null, VRR + ' (planned on your floor plan before VRX quotes)'),
          S('Site plan', 'Floor area and ceiling height, station footprint, spectator space, entry and exit paths are collected before VRX quotes the room', VRR),
        ],
        power: [
          S('Per station', 'Up to about 15 A at 120 V at peak', VRR),
          S('Attendant station', '8.5 A', VRR),
          S('Circuits', null, VRR + ' (VRX confirms the circuits for your site in the quote)'),
        ],
        network: [
          S('Wired network', 'For the RaceRoom server, the attendant tablet and leaderboards', VRR),
          S('Server', 'RaceRoom server and software for linked races', VRR),
          S('PC', 'One per station, with sound', VRR),
        ],
        motion: [
          S('Per station', '1.5 in D-BOX motion, same specification as Level 1', VRR),
          S('Upgrades', '3 in or 6 in D-BOX motion', VRR),
        ],
        controls: [
          S('Per station', 'Direct-drive steering with a GT-style wheel, three-pedal set, racing seat', VRR),
          S('Displays', '65 in 4K per station; add leaderboard and spectator screens', VRR),
        ],
        software: [
          S('Licenses', 'iRacing commercial licenses (4 stations, 1 admin), or Assetto Corsa lifetime licenses with venue management', VRR),
          S('License terms', 'iRacing renews yearly after the first year. Assetto Corsa is lifetime with yearly venue management. Every station, spectator screen and admin station needs its own license; the first year is included with the room.', VRR),
        ],
        included: [
          S('Stations', '4 iMotion', VRR),
          S('Room', 'Attendant tablet with management software; containment fencing and a branded backdrop as specified', VRR),
          S('Spares', 'Motion actuator, steering and pedal system, PC', VRR),
        ],
        delivery: [
          S('Freight, installation and training', null, VRR + ' (quoted for your location)'),
          S('Schedule', 'Lead time and installation are scheduled from your opening date', VRR),
        ],
      },
      storeUrl: `${STORE}/pages/vrx-race-room`, quoteUrl: QUOTE_ROOM,
      source: VRR,
    },
    {
      id: 'larger-rooms', name: 'Larger rooms', fullName: 'VRX RaceRoom, larger rooms', series: 'RaceRoom',
      line: 'A grid, a ring, or a whole floor of linked stations.',
      use: ['venue'], commercial: 'yes', tags: ['Quote only'],
      price: { mode: 'quote' },
      tile: { from: 'cdn:vrx2-raceroom-ring-1800.webp', fit: 'contain', alt: 'Ring of eight VRX iMotion simulators (VRX rendering)' },
      media: [
        { from: 'cdn:vrx2-raceroom-ring-1800.webp', fit: 'contain', caption: 'Ring of eight (rendering)', alt: 'Ring of eight VRX iMotion simulators (VRX rendering)' },
        { from: 'cdn:vrx2-raceroom-pro-series-1632.webp', fit: 'cover', caption: 'Ten stations in a venue', alt: 'Ten VRX simulators lined up in a venue' },
        { from: 'raw:vrx some good photos/SÉLECTIONS.00_03_51_08.Still017.jpg', fit: 'cover', caption: 'A line of stations in a venue', alt: 'A line of VRX simulators with large displays in a venue' },
        { from: 'raw:vrx some good photos/SÉLECTIONS.00_03_53_22.Still018.jpg', fit: 'cover', caption: 'Stations in a venue', alt: 'VRX simulator seats with the VRX logo in a row in a venue' },
        { from: 'cdn:vrx2-detail-factory-2-1800.webp', fit: 'cover', caption: 'A Rec Room station in the VRX workshop', alt: 'A Rec Room station with a single curved display, in the VRX workshop' },
        { from: 'cdn:vrx3-imotion-workshop-line-seats-2000.webp', fit: 'cover', caption: 'Stations in the VRX workshop', alt: 'Row of black bucket seats wrapped in plastic on motion bases in a workshop, with displays behind.' },
      ],
      variants: [],
      specs: {
        space: [
          S('Size', "Rooms start at two stations and grow from there; VRX's layout rendering shows a ring of eight", VRR),
          S('Layout', 'Lines, pairs facing spectators, or a ring around a central leaderboard', VRR),
          S('Room layout', null, VRR + ' (planned on your floor plan before VRX quotes)'),
        ],
        power: [
          S('Per station', 'Up to about 15 A at 120 V at peak', VRR),
          S('Attendant station', '8.5 A', VRR),
          S('Circuits', null, VRR + ' (VRX confirms the circuits for your site in the quote)'),
        ],
        network: [
          S('Wired network', 'For the RaceRoom server, the attendant tablet and leaderboards', VRR),
        ],
        motion: [
          S('Per station', '1.5 in D-BOX motion; 3 in or 6 in as an upgrade', VRR),
        ],
        controls: [
          S('Upgrades', 'Spectator and leaderboard screens, larger displays, VR per simulator', VRR),
          S('Branding', 'Custom simulator wraps to match your branding', VRR),
        ],
        software: [
          S('Licenses', 'iRacing (renewed yearly after the first year) or Assetto Corsa lifetime with yearly venue management. Every station, spectator screen and admin station needs its own license; the first year is included with the room.', VRR),
        ],
        included: [],
        delivery: [
          S('Freight, installation and training', null, VRR + ' (quoted for your location)'),
          S('Schedule', 'Lead time and installation are scheduled from your opening date', VRR),
        ],
      },
      storeUrl: `${STORE}/pages/vrx-race-room`, quoteUrl: QUOTE_ROOM,
      source: VRR + '; raw stills from the VRX marketing library',
    },
    {
      id: 'mobile-platform', name: 'Mobile event platform', fullName: 'VRX iMotion on the mobile event platform', series: 'iMotion',
      line: 'The same station on wheels, for events and showrooms.',
      use: ['venue'], commercial: 'yes', tags: ['Quote only'],
      price: { mode: 'quote', estimate: 'mobile-platform', estimateLabel: 'Estimated add-on' },
      tile: { from: 'cdn:vrx3-imotion-mobile-event-platform-white-2000.webp', fit: 'cover', alt: 'iMotion on a low black mobile event platform with a display stand, seat, wheel and a subwoofer, on a white background.' },
      media: [
        { from: 'cdn:vrx3-imotion-mobile-event-platform-white-2000.webp', fit: 'cover', alt: 'iMotion on a low black mobile event platform with a display stand, seat, wheel and a subwoofer, on a white background.' },
        { from: 'cdn:vrx2-mobile-platform-dark-1800.webp', fit: 'cover', caption: 'An iMotion on the mobile event platform with a triple display stand.', alt: "An iMotion on VRX's mobile event platform with its integrated display stand" },
        { from: 'cdn:vrx3-imotion-event-booth-crowd-720.webp', fit: 'cover', caption: 'At a trade show', alt: 'Crowd watching a driver in a VR headset on a simulator at a trade show booth with a VRX banner.' },
      ],
      variants: [],
      specs: {
        space: [
          S('Base', 'A mobile base on casters', VR),
        ],
        power: [
          S('Per simulator', 'Up to about 15 A at 120 V at peak', VR),
        ],
        network: [
          S('PC', 'On the shelf of the integrated display stand', VR),
        ],
        motion: [
          S('System', 'iMotion: four D-BOX actuators, heave, pitch and roll', VR),
        ],
        controls: [
          S('Displays', 'Integrated triple-display stand; a single-screen version is available on request', `${VR}; ${VRR}`),
          S('Wrap', 'Custom wrap as an option', VRR),
        ],
        software: [],
        included: [
          S('Platform', 'Mobile base with an integrated triple-display stand that carries the PC shelf, speakers and subwoofer', VR),
          S('Simulator', 'An iMotion, configured in your quote', VR),
        ],
        delivery: [
          S('Freight and training', null, VR),
          S('Track record', "VRX has taken its simulators to auto shows, E3, IAAPA, Hyundai's brand experience and Barrett-Jackson auctions", VRR),
        ],
      },
      storeUrl: `${STORE}/pages/vrx-racing`, quoteUrl: QUOTE_VRX,
      source: `${VR}; ${VRR}`,
    },
  ],
};

// ---------------------------------------------------------------- DOF Reality
// Angle names per image index for DOF's studio renders (same shoot order on most models).
const A_STD = { 0: 'three-quarter view', 1: 'side view', 2: 'rear three-quarter view', 3: 'view from above', 4: 'three-quarter view from the other side', 7: 'rear view' };
const A_HEAVE = { 0: 'three-quarter view', 1: 'side view', 2: 'rear three-quarter view', 4: 'view from above', 5: 'platform tilted in motion', 6: 'rear view' };
const A_SIX = { 0: 'three-quarter view', 1: 'side view', 2: 'rear three-quarter view', 3: 'view from above', 4: 'three-quarter view from the other side', 7: 'rear view' };
const A_M2 = { 0: 'three-quarter view', 1: 'side view', 2: 'rear three-quarter view', 3: 'three-quarter view from the other side', 5: 'front three-quarter view', 6: 'rear view' };

function dofImages(handle, name, picks, angles) {
  return picks.map((i) => ({ from: `product:${handle}#${i}`, fit: 'contain', alt: `DOF Reality ${name}, ${angles[i]}` }));
}

const dofPro = (id, name, axes, racing, flight, picks, angles, line) => ({
  id, name, fullName: `DOF Reality ${name} ${axes} Pro Motion Platform`, series: 'Pro',
  line, use: ['venue', 'home'], commercial: 'yes', tags: ['Commercial line'],
  handle: racing, showWeight: false, layout: 'platform',
  variants: [
    { id: 'racing', name: 'Racing', handle: racing },
    { id: 'flight', name: 'Flight', handle: flight },
  ],
  media: dofImages(racing, name, picks, angles),
});
const dofHero = (id, name, axes, racing, r, picks, angles, line) => ({
  id, name, fullName: `DOF Reality ${name} ${axes} Hero Motion Platform`, series: 'Hero',
  line, use: ['home'], commercial: 'ask', tags: ['Home line'],
  handle: racing, showWeight: true, layout: 'platform',
  variants: [
    { id: 'racing', name: 'Racing', handle: racing },
    { id: 'r', name: `Flight (${name}r)`, handle: r, line: `${name}r: smooth SFU gearbox for flight and heli` },
  ],
  media: dofImages(racing, name, picks, angles),
});

const dof = {
  id: 'dof', name: 'DOF Reality', status: 'live', order: 2,
  logo: { light: 'cdn:brand-logo-dof-reality.svg', dark: 'cdn:brand-logo-dof-reality.svg', recolor: { '#ACBCCD': '#2E3742' } },
  tagline: 'Full motion platforms and seat movers, built to order.',
  about: 'Full motion platforms from 2 to 6 axes, plus seat movers. Built to order, with insured freight to the US and Canada in the price.',
  aboutSource: DOF_H3,
  storeUrl: `${STORE}/collections/dof-reality`,
  cover: { from: 'product:dof-reality-p3e-3-axis-pro-motion-platform#4', fit: 'contain', alt: 'DOF Reality P3e, three-quarter view' },
  models: [
    dofPro('p2e', 'P2e', '2-Axis', 'dof-reality-p2e-2-axis-pro-motion-platform', 'dof-reality-p2e-2-axis-pro-motion-platform-flight', [0, 1, 2, 4, 7, 3], A_STD, '2 axes: pitch and roll. Pro speed, 75 cm/s.'),
    dofPro('p3e', 'P3e', '3-Axis', 'dof-reality-p3e-3-axis-pro-motion-platform', 'dof-reality-p3e-3-axis-pro-motion-platform-flight', [0, 1, 2, 4, 7, 3], A_STD, '3 axes: pitch, roll and yaw. Pro speed, 75 cm/s.'),
    dofPro('p4e', 'P4e', '4-Axis', 'dof-reality-p4e-4-axis-pro-motion-platform-with-heave', 'dof-reality-p4e-4-axis-pro-motion-platform-with-heave-flight', [0, 1, 2, 5, 6, 4], A_HEAVE, '4 axes: adds heave to pitch, roll and yaw.'),
    dofPro('p6e', 'P6e', '6-Axis', 'dof-reality-p6e-6-axis-pro-motion-platform', 'dof-reality-p6e-6-axis-pro-motion-platform-flight', [0, 1, 2, 3, 4, 7], A_SIX, '6 axes: pitch, roll, yaw, heave, surge and sway.'),
    {
      id: 'mp2e', name: 'MP2e', fullName: 'DOF Reality MP2e 2DOF Pro Seat Mover', series: 'Pro',
      line: 'Pro seat mover: the seat moves, your controls stay put.', use: ['venue', 'home'], commercial: 'yes', tags: ['Commercial line'],
      handle: 'dof-reality-mp2e-2dof-pro-seat-mover', showWeight: true, layout: 'mover', variants: [],
      media: [
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#2', fit: 'cover', alt: 'DOF Reality MP2e under a red bucket seat in a cockpit, three-quarter view' },
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#3', fit: 'cover', alt: 'DOF Reality MP2e under a red bucket seat in a cockpit, side view' },
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#4', fit: 'cover', alt: 'DOF Reality MP2e in a cockpit, three-quarter view from the other side' },
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#0', fit: 'cover', alt: 'DOF Reality MP2e seat-mover base on its own, with its two motors' },
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#5', fit: 'cover', alt: 'DOF Reality MP2e under a white seat in a cockpit' },
        { from: 'product:dof-reality-mp2e-2dof-pro-seat-mover#7', fit: 'cover', alt: 'A driver in a VR headset on a DOF Reality seat mover' },
      ],
    },
    dofHero('h2', 'H2', '2-Axis', 'dof-reality-h2-2-axis-motion-platform', 'dof-reality-h2r-2-axis-motion-platform-flight-universal', [0, 1, 2, 4, 7, 3], A_STD, '2 axes: pitch and roll. The whole cockpit moves.'),
    dofHero('h3', 'H3', '3-Axis', 'dof-reality-h3-3-axis-motion-platform', 'dof-reality-h3r-3-axis-motion-platform-flight-universal', [0, 1, 2, 4, 7, 3], A_STD, '3 axes, with yaw for rear traction loss.'),
    dofHero('h4', 'H4', '4-Axis', 'dof-reality-h4-motion-platform', 'dof-reality-h4r-4-axis-motion-platform-with-heave-flight-universal', [0, 1, 2, 5, 6, 4], A_HEAVE, '4 axes: adds heave to the H3.'),
    dofHero('h6', 'H6', '6-Axis', 'dof-reality-h6-6-axis-motion-platform', 'dof-reality-h6r-6-axis-motion-platform-flight-universal', [0, 1, 2, 3, 4, 7], A_SIX, '6 axes on Hero motors.'),
    {
      id: 'm2', name: 'M2', fullName: 'DOF Reality M2 2DOF Compact Motion Simulator', series: 'Seat mover',
      line: 'Compact seat mover: 2 axes, the seat moves.', use: ['home'], commercial: 'no', tags: [],
      handle: 'dof-reality-m2-2dof-compact-motion-simulator', showWeight: true, layout: 'mover', variants: [],
      media: dofImages('dof-reality-m2-2dof-compact-motion-simulator', 'M2', [0, 1, 2, 3, 5, 6], A_M2),
    },
  ],
  // Brand-wide specs added to every DOF model (DOF spec tables are parsed per model at build time).
  common: {
    network: [
      S('PC', 'One Windows PC per seat runs the motion software. Not included.', DOF_H3),
      S('Connection', 'The control unit connects to the PC by USB', DOF_H3),
      S('Console', "PS5 or Xbox through DOF Reality's MagicBox adapter, for games that send motion data", DOF_H3),
      S('VR', 'Supported through OpenVR Motion Compensation', DOF_P3),
    ],
    software: [
      S('Motion software', 'SimRacingStudio license included', DOF_H3),
      S('Games', '60+ PC titles, including iRacing, Assetto Corsa Competizione, Le Mans Ultimate and rFactor 2', DOF_P3),
    ],
    delivery: [
      S('Lead time', 'Built to order. Ships within about 3 weeks and arrives about 4 to 6 weeks from your order.', DOF_H3),
      S('Freight', 'Insured freight to the US and Canada is included in the price', DOF_H3),
      S('Import fees', 'Depending on your country, the carrier may bill import fees at delivery. They are never charged at checkout.', DOF_H3),
      S('Assembly', 'Arrives in two boxes. You bolt it together with the included tools; we help by phone during setup.', DOF_H3),
      S('Returns', 'Built to order, so once your order is placed it cannot be returned for a change of mind', DOF_H3),
    ],
  },
  layouts: {
    platform: {
      controls: [S('Wheel, pedals and seat', 'Not included. Your wheel base, pedals, shifter and seat bolt to the platform and move with you.', DOF_H3)],
      space: [S('Floor', 'Stands on its own frame. Set it on a flat, level floor.', DOF_H3)],
    },
    mover: {
      controls: [S('Wheel, pedals and seat', 'The seat moves; your wheel and pedals stay on your existing cockpit or stand. Seat and controls are not included.', null /* per model */)],
      space: [],
    },
  },
};

// ---------------------------------------------------------------- Trak Racer
const TR8 = P('tr8-pro-v2-racing-simulator') + ' (About this product: Key specs, Will it fit, Delivery and setup, Warranty and returns; read 2026-12-09)';
const trImgs = (handle, name, list) => list.map(([i, alt, fit = 'contain', bg]) => ({ from: `product:${handle}#${i}`, fit, bg, alt: `Trak Racer ${name}, ${alt}` }));
const DIMS_BG = '#15171A';

const trak = {
  id: 'trak-racer', name: 'Trak Racer', status: 'live', order: 3,
  logo: { light: 'cdn:brand-logo-trak-racer.png', dark: 'cdn:brand-logo-trak-racer.png', recolorPngTextFromX: 0.245 },
  tagline: 'Racing and flight cockpits, designed and engineered in Australia.',
  about: 'Racing and flight simulator cockpits, from a single rig to a complete ready-to-race bundle. Partners of the Alpine F1 team and Airbus.',
  aboutSource: P('tr160-v5-racing-simulator-with-seat-slider-kit') + '; ' + P('ready-2-race-tr8-pro-racing-simulator-pro-bundle'),
  storeUrl: `${STORE}/collections/trak-racer`,
  cover: { from: 'product:tr160-v5-racing-simulator-with-seat-slider-kit#2', fit: 'contain', alt: 'Trak Racer TR160 V5 with triple screens' },
  models: [
    {
      id: 'r2r-tr8-pro', name: 'Ready 2 Race TR8 Pro', fullName: 'Trak Racer Ready 2 Race TR8 PRO Racing Simulator (Pro Bundle)', series: 'Bundle',
      line: 'Complete rig: cockpit, direct drive wheel, pedals, seat and shifter.', use: ['home'], commercial: 'ask', tags: ['Ready to race'],
      handle: 'ready-2-race-tr8-pro-racing-simulator-pro-bundle', variants: [],
      media: [
        ...trImgs('ready-2-race-tr8-pro-racing-simulator-pro-bundle', 'Ready 2 Race TR8 Pro bundle', [
          [0, 'every part of the bundle laid out: cockpit, seat, wheel base, wheel, pedals, shifter and mounts'],
          [2, 'TR8 Pro cockpit'],
          [4, 'Simucube 2 Pro direct drive wheel base'],
          [5, 'Conspit 310 APEX steering wheel'],
          [3, 'VNM three-pedal set'],
          [6, 'GT style fixed fiberglass seat'],
        ]),
      ],
      specs: {
        space: [
          S('Seat fit', 'S to XL, up to a 42 in waist; seat rated up to 160 kg (352 lb)', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
        ],
        network: [
          S('PC', 'PC compatible only. Computer and monitor not included.', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
        ],
        controls: [
          S('Wheel base', 'Simucube 2 Pro direct drive, 25 Nm, on a universal direct motor mount', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
          S('Wheel', 'Conspit 310 APEX, aluminum alloy', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
          S('Pedals', 'VNM three-pedal set with a 200 kg load-cell brake', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
          S('Shifter', 'VNM shifter: H-pattern up to 7 speeds (6 plus reverse) or sequential', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
          S('Seat', 'GT style fixed fiberglass seat with seat brackets', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
          S('Display mount', 'Integrated single monitor stand for screens up to 70 in; VESA 75 to 400 mm', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
        ],
        included: [
          S('In the bundle', 'TR8 Pro cockpit; integrated single monitor stand for screens up to 70 in; Simucube 2 Pro direct drive wheel base (R2); universal direct motor mount; GT-style fixed fiberglass seat with brackets; Conspit 310 APEX steering wheel; VNM 3-pedal set; VNM H-pattern and sequential shifter', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle') + ' (in the box and not included lists)'),
          S('Not included', 'Handbrake; gaming PC (PC only, no console); monitor', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle') + ' (in the box and not included lists)'),
        ],
        delivery: [
          S('Assembly', 'The TR8 Pro cockpit assembles in 30 to 60 minutes', P('ready-2-race-tr8-pro-racing-simulator-pro-bundle')),
        ],
      },
    },
    {
      id: 'tr160-v5', name: 'TR160 V5', fullName: 'Trak Racer TR160 V5 Racing Simulator with Seat Slider Kit', series: 'TR160',
      line: 'Cockpit with seat slider kit and over 30 add-ons to choose from.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'tr160-v5-racing-simulator-with-seat-slider-kit', variants: [],
      media: trImgs('tr160-v5-racing-simulator-with-seat-slider-kit', 'TR160 V5', [
        [0, 'black, with a curved monitor'],
        [1, 'black, with the included items marked'],
        [2, 'with triple screens'],
        [4, 'front view'],
        [5, 'white edition'],
        [12, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [S('Width', '756 mm (29.76 in) overall; base 660 mm (26 in)', P('tr160-v5-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 13)'), S('Length', '1122 to 1972 mm (44.17 to 77.64 in) overall; base 1455 mm (56.89 in)', P('tr160-v5-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 13)'), S('Height', '1113 mm (43.82 in) at the seat top', P('tr160-v5-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 13)')],
        controls: [
          S('Wheel mount', 'Trak Racer TR One wheel mount compatible; side-mounted wheel uprights on heavier duty brackets', P('tr160-v5-racing-simulator-with-seat-slider-kit')),
          S('Expansion', 'Over 30 add-on accessories; flight simulator expandable', P('tr160-v5-racing-simulator-with-seat-slider-kit')),
        ],
        power: [S('Power', 'None needed for the cockpit itself', TR8)],
        included: [
          S('In the box', 'TR160 V5 aluminum profile frame; TR One wheel mount base kit; TR Gen 2 shifter mount with over-sized shifter support; side chassis support with TR support plate; seat slider rails and adjustment bar; rubber feet; cable ties, clips and colored dust strips; mounting screws, brackets and fixtures; assembly tool kit', P('tr160-v5-racing-simulator-with-seat-slider-kit') + ' (in the box and not included lists)'),
          S('Not included', 'Seat; pedal mount; TR One wheel deck or direct-drive front mount; wheel base, wheel and pedals; shifter and handbrake; monitor and monitor stand', P('tr160-v5-racing-simulator-with-seat-slider-kit') + ' (in the box and not included lists)'),
        ],
      },
    },
    {
      id: 'trx-v2', name: 'TRX V2', fullName: 'Trak Racer TRX V2 Racing Simulator', series: 'TRX',
      line: 'Switches between Formula and GT seating positions in minutes.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'racing-trx-v2-black',
      variants: [
        { id: 'black', name: 'Black', handle: 'racing-trx-v2-black' },
        { id: 'alpine', name: 'Alpine Racing', handle: 'alpine-racing-trx-v2-racing-simulator', line: 'Developed with Alpine F1 engineers' },
        { id: 'bull-blue', name: 'Bull Blue', handle: 'racing-trx-bull-blue' },
        { id: 'silver-arrow', name: 'Silver Arrow', handle: 'racing-trx-silver-arrow' },
        { id: 'sunset-orange', name: 'Sunset Orange', handle: 'trx-v2-racing-simulator-sunset-orange' },
        { id: 'tifosi-red', name: 'Tifosi Red', handle: 'racing-trx-tifosi-red' },
      ],
      media: trImgs('racing-trx-v2-black', 'TRX V2', [
        [0, 'black, three-quarter view'],
        [1, 'with the included items marked'],
        [2, 'rear three-quarter view'],
        [3, 'seat side view'],
        [5, 'front view'],
        [8, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [S('Width', '820 mm (32.28 in) overall; frame 710 mm (28 in)', P('racing-trx-v2-black') + ' (Trak Racer dimensions drawing, product image 9)'), S('Length', '1519 mm (59.80 in); 1824 to 2200 mm (71.8 to 86.6 in) in F1 seating', P('racing-trx-v2-black') + ' (Trak Racer dimensions drawing, product image 9)'), S('Height', '860 mm (33.85 in) at the wheel deck', P('racing-trx-v2-black') + ' (Trak Racer dimensions drawing, product image 9)')],
        network: [S('Platforms', 'PC, PlayStation and Xbox', P('racing-trx-bull-blue'))],
        controls: [
          S('Positions', 'Formula and GT, switched in a matter of minutes', P('racing-trx-bull-blue')),
          S('Adjustment', 'Seating position, pedal height and wheel placement', P('racing-trx-bull-blue')),
        ],
        power: [S('Power', 'None needed for the cockpit itself', TR8)],
        included: [
          S('In the box', 'Tubular chassis; seat assembly, adjustable for height and angle; fast-adjusting pedal mount; rubber feet; assembly tool kit', P('racing-trx-v2-black') + ' (in the box and not included lists)'),
          S('Not included', 'Seat; wheel mount for your wheel base; wheel base, wheel and pedals; shifter and handbrake; monitor and monitor stand', P('racing-trx-v2-black') + ' (in the box and not included lists)'),
        ],
      },
    },
    {
      id: 'tr120s-v2', name: 'TR120S V2', fullName: 'Trak Racer TR120S V2 Racing Simulator with Seat Slider Kit', series: 'TR120',
      line: 'Rigid wide-body cockpit with seat slider rails.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'tr120s-v2-racing-simulator-with-seat-slider-kit', variants: [],
      media: trImgs('tr120s-v2-racing-simulator-with-seat-slider-kit', 'TR120S V2', [
        [0, 'with a curved monitor'],
        [1, 'with the included items marked'],
        [3, 'three-quarter view'],
        [4, 'with triple screens'],
        [6, 'side view'],
        [7, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [S('Width', '756 mm (29.76 in) overall; base 660 mm (26 in)', P('tr120s-v2-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 8)'), S('Length', '1293 to 2042 mm (50.91 to 80.39 in) overall; base 1208 mm (47.56 in)', P('tr120s-v2-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 8)'), S('Height', '1073 mm (42.24 in) at the seat top', P('tr120s-v2-racing-simulator-with-seat-slider-kit') + ' (Trak Racer dimensions drawing, product image 8)')],
        controls: [
          S('Wheel mount', 'Trak Racer TR One wheel mount compatible; side-mounted wheel uprights on heavier duty brackets', P('tr120s-v2-racing-simulator-with-seat-slider-kit')),
          S('Expansion', 'Over 30 add-on accessories; flight simulator expandable', P('tr120s-v2-racing-simulator-with-seat-slider-kit')),
        ],
        power: [S('Power', 'None needed for the cockpit itself', TR8)],
        included: [
          S('In the box', 'TR120S V2 aluminum profile frame; TR One wheel mount base kit; seat slider rails; rubber feet; cable ties and colored dust strips; mounting screws, brackets and fixtures; assembly tool kit', P('tr120s-v2-racing-simulator-with-seat-slider-kit') + ' (in the box and not included lists)'),
          S('Not included', 'Seat; pedal mount; TR One wheel deck or direct-drive front mount; wheel base, wheel and pedals; shifter and handbrake; monitor and monitor stand', P('tr120s-v2-racing-simulator-with-seat-slider-kit') + ' (in the box and not included lists)'),
        ],
      },
    },
    {
      id: 'tr8-pro-v2', name: 'TR8 PRO V2', fullName: 'Trak Racer TR8 PRO V2 Racing Simulator', series: 'TR8',
      line: 'Rigid, adjustable and small: assembles in about 45 minutes.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'tr8-pro-v2-racing-simulator', variants: [],
      media: trImgs('tr8-pro-v2-racing-simulator', 'TR8 PRO V2', [
        [0, 'with a curved monitor'],
        [1, 'black, with the included items marked'],
        [3, 'with triple screens'],
        [4, 'with triple screens, from behind the seat'],
        [5, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [
          S('Footprint', 'Small footprint to fit most small spaces', P('tr8-pro-v2-racing-simulator')),
          S('Width', '755 mm (29.72 in) overall; base 600 mm (23.62 in)', P('tr8-pro-v2-racing-simulator') + ' (Trak Racer dimensions drawing, product image 6)'), S('Length', '1270 to 1494 mm (50 to 58.82 in) overall; frame 1300 mm (51.18 in)', P('tr8-pro-v2-racing-simulator') + ' (Trak Racer dimensions drawing, product image 6)'), S('Height', '1070 mm (42.13 in) at the seat top', P('tr8-pro-v2-racing-simulator') + ' (Trak Racer dimensions drawing, product image 6)'),
        ],
        controls: [
          S('Wheel mount', 'Angle, slide and height adjustable; 130 mm forward and back slider', TR8),
          S('Wheel torque', 'Up to 30 Nm direct drive without flex', TR8),
          S('Pedal plate', 'Holds up to 180 kg of braking force without flex', TR8),
          S('Displays', 'Optional integrated single and triple monitor stands', P('tr8-pro-v2-racing-simulator')),
          S('Expansion', 'Flight simulator expandable', P('tr8-pro-v2-racing-simulator')),
        ],
        power: [S('Power', 'None needed for the cockpit itself', TR8)],
        included: [
          S('In the box', '2 in iron tube chassis; wheel mount, adjustable for angle, slide and height; pedal mount, adjustable for angle; gear shifter mount, left or right side; seat sliders; bucket seat mounting brackets; tools, screws and assembly instructions', P('tr8-pro-v2-racing-simulator') + ' (in the box and not included lists)'),
          S('Not included', 'Seat; wheel base, wheel and pedals; shifter and handbrake; monitor and monitor stand', P('tr8-pro-v2-racing-simulator') + ' (in the box and not included lists)'),
        ],
        delivery: [S('Assembly', 'About 45 minutes', P('tr8-pro-v2-racing-simulator'))],
      },
    },
    {
      id: 'tr80s', name: 'TR80S', fullName: 'Trak Racer TR80S Racing Simulator', series: 'TR80',
      line: 'Value cockpit with a Formula and GT hybrid pedal plate.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'tr80s-racing-simulator', variants: [],
      media: trImgs('tr80s-racing-simulator', 'TR80S', [
        [0, 'three-quarter view'],
        [2, 'with triple screens'],
        [3, 'with a curved monitor'],
        [7, 'with the included items marked'],
        [5, 'front view of the frame'],
        [1, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [S('Width', '756 mm (29.76 in) overall; base 660 mm (26 in)', P('tr80s-racing-simulator') + ' (Trak Racer dimensions drawing, product image 2)'), S('Length', '1293 to 2042 mm (50.91 to 80.39 in) overall; base 1208 mm (47.56 in)', P('tr80s-racing-simulator') + ' (Trak Racer dimensions drawing, product image 2)'), S('Height', '1073 mm (42.24 in) at the seat top', P('tr80s-racing-simulator') + ' (Trak Racer dimensions drawing, product image 2)')],
        controls: [
          S('Pedal plate', 'Formula and GT hybrid; pre-drilled to fit all the major pedal brands', P('tr80s-racing-simulator')),
          S('Wheel mount', 'Side-mounted wheel uprights on heavier duty brackets', P('tr80s-racing-simulator')),
          S('Expansion', 'Flight simulator expandable', P('tr80s-racing-simulator')),
        ],
        power: [S('Power', 'None needed for the cockpit itself', TR8)],
        included: [
          S('In the box', 'TR80S aluminum profile frame; wheel mount; Formula and GT hybrid pedal plate; rubber feet; cable ties and colored dust strips; mounting screws, brackets and fixtures; assembly tool kit', P('tr80s-racing-simulator') + ' (in the box and not included lists)'),
          S('Not included', 'Seat; wheel base, wheel and pedals; shifter and handbrake; monitor and monitor stand', P('tr80s-racing-simulator') + ' (in the box and not included lists)'),
        ],
      },
    },
    {
      id: 'tr160-flight', name: 'TR160 Flight', fullName: 'Trak Racer TR160 Flight Simulator Cockpit with Seat', series: 'TR160',
      line: 'Flight and racing cockpit with seat, on thicker-walled profile.', use: ['home'], commercial: 'ask', tags: ['Flight'],
      handle: 'tr160-flight-with-flight-seat', variants: [],
      media: trImgs('tr160-flight-with-flight-seat', 'TR160 Flight cockpit', [
        [0, 'three-quarter view'],
        [1, 'with a curved screen, from behind'],
        [4, 'front view'],
        [6, 'from above with a curved screen'],
        [2, 'three-quarter view from the other side'],
        [8, 'dimensions drawing', 'contain', DIMS_BG],
      ]),
      specs: {
        space: [S('Width', '756 mm (29.76 in) overall; base 660 mm (26 in)', P('tr160-flight-with-flight-seat') + ' (Trak Racer dimensions drawing, product image 9)'), S('Length', '1122 to 1972 mm (44.17 to 77.64 in) overall; base 1455 mm (56.89 in)', P('tr160-flight-with-flight-seat') + ' (Trak Racer dimensions drawing, product image 9)'), S('Height', '1309 mm (51.54 in) at the seat top', P('tr160-flight-with-flight-seat') + ' (Trak Racer dimensions drawing, product image 9)')],
        controls: [
          S('Mounts', 'Flight sim mounts and a sim racing gear shift mount; Trak Racer TR One wheel mount compatible', P('tr160-flight-with-flight-seat')),
          S('Expansion', 'Over 30 add-on accessories', P('tr160-flight-with-flight-seat')),
        ],
        included: [
          S('In the box', '160 x 40 mm black anodized aluminum chassis; 120 x 40 mm aluminum wheel supports; dual reclining flight seat; seat slider rails; left and right side mounts for flight controls; 4-way adjustable pre-drilled pedal mount; mounting fixtures and corner brackets; 4 rubber feet; red profile strips and 10 cable clips; assembly tool kit', P('tr160-flight-with-flight-seat') + ' (in the box and not included lists)'),
          S('Frame', 'Thicker-walled aluminum profile with heavier duty brackets', P('tr160-flight-with-flight-seat')),
          S('Not included', 'Flight controls (yoke or joystick, throttle, rudder pedals); seat belt harness; monitor and monitor stand', P('tr160-flight-with-flight-seat') + ' (in the box and not included lists)'),
        ],
        power: [
          S('Power', 'None needed for the cockpit itself', TR8),
        ],
      },
    },
  ],
  common: {
    delivery: [
      S('Ships', "From Trak Racer's US warehouses, typically 1 to 2 business days to dispatch", TR8),
      S('Transit', 'About 5 to 10 business days to deliver. No import fees.', TR8),
      S('Where', 'Contiguous United States at checkout; Alaska, Hawaii and Puerto Rico by request', TR8),
      S('Assembly', "You assemble it with the included tools and Trak Racer's manual", TR8),
      S('Warranty', 'Trak Racer warranty, 12 months to 5 years depending on the item; ask for this model\'s term', TR8),
      S('Returns', 'Within 14 days of dispatch, unused and in the original packaging, with a return authorization; refunded less original shipping', TR8),
    ],
  },
};

// ---------------------------------------------------------------- Next Level Racing
const nlrImgs = (handle, name, list) => list.map(([i, alt, fit = 'contain']) => ({ from: `product:${handle}#${i}`, fit, alt: `Next Level Racing ${name}, ${alt}` }));
const FGT = P('f-gt-pro');
const FGTB = P('f-gt-pro-bundle-complete-formula-and-gt-racing-solution');
const FER = P('ferrari-bundle');
const FERC = P('f-gt-elite-160-scuderia-ferrari-edition');
const MV3 = P('motion-platform-v3');
const MPL = P('motion-plus-platform');
const GTE = P('gtelite-racing-simulator-cockpit-wheel-plate-edition');

const nlr = {
  id: 'nlr', name: 'Next Level Racing', status: 'live', order: 4,
  logo: { light: 'cdn:brand-logo-next-level-racing.svg', dark: 'cdn:brand-logo-next-level-racing.svg', recolor: { white: '#111214' } },
  tagline: 'Cockpits and motion platforms for racing and flight.',
  about: 'Cockpits from steel tube to 160 mm aluminum profile, including Ferrari and FIA licensed models, plus motion platforms.',
  aboutSource: `${FER}; ${FGTB}; ${MV3}`,
  storeUrl: `${STORE}/collections/next-level-racing`,
  cover: { from: 'product:motion-plus-platform#5', fit: 'contain', alt: 'Next Level Racing cockpit with a monitor on a Motion Plus Platform' },
  models: [
    {
      id: 'ferrari-bundle', name: 'F-GT Elite 160 Ferrari bundle', fullName: 'Next Level Racing F-GT Elite 160 Scuderia Ferrari Edition Simulator Bundle', series: 'Elite',
      line: 'Ferrari licensed 160 mm aluminum cockpit, seat and monitor mount.', use: ['home'], commercial: 'ask', tags: ['Bundle'],
      handle: 'ferrari-bundle', variants: [],
      media: nlrImgs('ferrari-bundle', 'F-GT Elite 160 Scuderia Ferrari Edition bundle', [
        [8, 'cockpit, seat and monitor mount with a monitor'],
        [10, 'cockpit, seat and monitor mount'],
        [5, 'the cockpit on its own'],
        [7, 'Elite ES1 Scuderia Ferrari Edition seat'],
        [6, 'Elite Direct Monitor Mount'],
      ]),
      specs: {
        space: [
          S('Cockpit size', 'L 136 x W 84.2 x H 94.2 cm (53.5 x 33 x 37.1 in)', FER),
          S('Cockpit weight', '57.1 kg (125.9 lb)', FER),
        ],
        motion: [S('Motion', 'Works with Motion Platform V3 and Traction Plus Platform; mounting both needs the Elite Motion Adaptor Upgrade Kit', FERC)],
        controls: [
          S('Positions', 'Formula and GT', FER),
          S('Wheel base', 'Built for high-torque direct drive wheel bases', FER),
          S('Display', 'Elite Direct Monitor Mount: single 27 to 43 in flat screens or ultrawide up to 49 in; VESA 75 to 200 mm', FER),
        ],
        included: [
          S('In the box', 'F-GT Elite 160 Scuderia Ferrari Edition cockpit; Elite ES1 Scuderia Ferrari Edition seat; Elite Direct Monitor Mount', FER),
          S('Frame', '40/40, 40/80, 40/120 and 40/160 aluminum extrusion; powder coat and anodized finish', FER),
          S('Not included', 'Wheel base, wheel, pedals, shifter, monitor and floor mat', FER + ' (product page)'),
        ],
      },
    },
    {
      id: 'fgt-pro-bundle', name: 'F-GT Pro bundle', fullName: 'Next Level Racing F-GT Pro Racing Simulator Bundle', series: 'F-GT',
      line: 'FIA licensed Formula and GT cockpit with monitor mount and add-ons.', use: ['home'], commercial: 'ask', tags: ['Bundle'],
      handle: 'f-gt-pro-bundle-complete-formula-and-gt-racing-solution', variants: [],
      media: nlrImgs('f-gt-pro-bundle-complete-formula-and-gt-racing-solution', 'F-GT Pro bundle', [
        [5, 'cockpit with monitor mount, shifter arm and keyboard tray'],
        [1, 'the cockpit on its own'],
        [6, 'with a wheel and pedals fitted'],
        [7, 'a driver in the cockpit', 'cover'],
        [2, 'keyboard and mouse tray'],
        [3, 'shifter and handbrake arm'],
      ]),
      specs: {
        space: [
          S('Cockpit size', 'L 166.7 x W 54.2 x H 97.6 cm (65.6 x 21.3 x 38.4 in)', FGTB),
          S('Driver height', '155 to 200 cm (5 ft 1 in to 6 ft 7 in)', FGTB),
          S('Max user weight', '150 kg (330 lb)', FGTB),
          S('Cockpit weight', '49.5 kg (109 lb)', FGTB),
        ],
        motion: [S('Motion', 'Works with the Motion Plus Platform when the Motion Adaptor Frame is fitted', FGTB)],
        controls: [
          S('Positions', 'Formula and GT', FGTB),
          S('Display', 'Direct Monitor Mount for a single ultrawide or triple screens; VESA 75 to 200 mm; up to 50 kg (110 lb)', FGTB),
          S('Add-ons', 'Shifter and handbrake arms on either side; keyboard and mouse tray', FGTB),
        ],
        included: [
          S('In the box', 'F-GT Pro cockpit (Grey Edition); F-GT Pro Direct Monitor Mount; F-GT Pro Shifter and Handbrake Arm Add-on; F-GT Pro Direct Keyboard and Mouse Tray', FGTB),
          S('Frame', 'Reinforced steel tubing, powder-coated; FIA licensed design', FGTB),
          S('Not included', 'Electronics and the XL Premium Floor Mat', FGTB),
        ],
      },
    },
    {
      id: 'motion-v3', name: 'Motion Platform V3', fullName: 'Next Level Racing Motion Platform V3', series: 'Motion',
      line: 'Seat motion platform with pitch, roll and tactile feedback.', use: ['venue', 'home'], commercial: 'yes', tags: ['Commercial use'],
      handle: 'motion-platform-v3', variants: [],
      media: nlrImgs('motion-platform-v3', 'Motion Platform V3', [
        [0, 'three-quarter view'],
        [5, 'fitted under a cockpit seat'],
        [2, 'side view'],
        [3, 'front view'],
        [4, 'view from above'],
      ]),
      specs: {
        space: [
          S('Max user weight', '130 kg (286 lb)', MV3),
          S('Unit weight', '25 kg (55 lb)', MV3),
          S('Full performance', '+5 to +35 °C room temperature', MV3),
        ],
        power: [
          S('Power source', '110 to 240 V AC, 50 to 60 Hz', MV3),
          S('Max power', '350 W', MV3),
        ],
        network: [S('PC', 'Runs on a Windows PC; USB cable included', MV3)],
        motion: [
          S('Axes', 'Pitch and roll', MV3),
          S('Type', 'Seat mover: only the seat moves', MV3),
          S('Tactile', 'Two-point vibration from game telemetry', MV3),
        ],
        controls: [S('Cockpits', 'Fits most Next Level Racing cockpits, such as GTtrack and the Elite series; adapter kits for others', MV3)],
        software: [
          S('Platform Manager', 'Next Level Racing Platform Manager, with VR motion compensation', MV3),
          S('Games', 'Major racing and flight titles, such as iRacing, Assetto Corsa and Microsoft Flight Simulator', MV3),
          S('SDK', 'For custom VR projects, at extra cost', MV3),
        ],
        included: [S('In the box', 'V3 Motion Platform; Platform Manager software download; USB cable; power cable', MV3)],
        delivery: [S('Warranty', '2 years for home use; 1 year for commercial use', MV3)],
      },
    },
    {
      id: 'motion-plus', name: 'Motion Plus Platform', fullName: 'Next Level Racing Motion Plus Platform', series: 'Motion',
      line: 'Moves the whole cockpit: pitch, roll and partial heave from one unit.', use: ['venue', 'home'], commercial: 'yes', tags: ['Commercial use'],
      handle: 'motion-plus-platform', variants: [],
      media: nlrImgs('motion-plus-platform', 'Motion Plus Platform', [
        [0, 'the unit and its pivot bar'],
        [4, 'fitted under a cockpit'],
        [5, 'under a cockpit with a monitor'],
        [3, 'front view'],
        [6, 'under a cockpit, three-quarter view'],
      ]),
      specs: {
        space: [
          S('Max weight on the platform', '250 kg (550 lb)', MPL),
          S('Unit size', '70 x 18.2 x 20 cm (27.6 x 7.2 x 7.9 in)', MPL),
          S('Unit weight', '21.7 kg (48 lb) with pivot bar', MPL),
        ],
        power: [
          S('Power source', '4 A at 115 V AC, 60 Hz, or 2 A at 230 V AC, 50 Hz', MPL),
          S('Power supply', '321 W', MPL),
        ],
        network: [S('PC', 'Windows PC; USB and power cables included', MPL)],
        motion: [
          S('Axes', 'Pitch, roll and partial heave from one unit; full heave with a second unit', MPL),
          S('Combine', 'With Motion V3 or Traction Plus Platform; with Traction Plus the chassis gets 4 axes', MPL),
        ],
        controls: [S('Cockpits', 'Elite series and GTtrack; other rigs with adapter kits', MPL)],
        software: [
          S('Platform Manager', 'Next Level Racing Platform Manager, with VR Headway 2.0 compensation', MPL),
          S('Games', 'All major racing and flight games for PC', MPL),
        ],
        included: [S('In the box', 'Motion Plus Platform; foot assembly kit; pivot bar; Platform Manager software download; USB and power cables', MPL)],
        delivery: [S('Commercial warranty', '1 year for commercial customers', MPL)],
      },
    },
    {
      id: 'fgt-pro', name: 'F-GT Pro', fullName: 'Next Level Racing F-GT Pro Formula and GT Racing Simulator Cockpit', series: 'F-GT',
      line: 'Dual-position round tube cockpit for direct drive up to 25 Nm.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'f-gt-pro',
      variants: [
        { id: 'black', name: 'Black', handle: 'f-gt-pro' },
        { id: 'grey', name: 'Grey', handle: 'f-gt-pro-formula-and-gt-racing-simulator-cockpit-grey-edition' },
      ],
      media: nlrImgs('f-gt-pro', 'F-GT Pro, Black Edition', [
        [0, 'in the Formula position'],
        [1, 'three-quarter view'],
        [2, 'with a wheel and pedals'],
        [5, 'with a monitor on a floor mat'],
        [3, 'seat and wheel deck'],
      ]),
      specs: {
        space: [
          S('Size', 'L 166.7 x W 54.2 x H 97.6 cm (65.6 x 21.3 x 38.4 in)', FGT),
          S('Driver height', '155 to 200 cm (5 ft 1 in to 6 ft 7 in)', FGT),
          S('Max user weight', '150 kg (330 lb)', FGT),
          S('Weight', '49.5 kg (109 lb)', FGT),
        ],
        motion: [S('Motion', 'Not motion-ready by default; works with the Motion Plus Platform with the Motion Adaptor Frame', FGT)],
        controls: [
          S('Positions', 'Formula and GT', FGT),
          S('Wheel bases', 'High-end direct drive up to 25 Nm and load-cell pedals', FGT),
          S('Adjustment', 'Wheel and pedal plates, integrated seat slider, side shifter mounts', FGT),
        ],
        included: [S('In the box', 'F-GT Pro cockpit and mounting hardware', FGT)],
      },
    },
    {
      id: 'gtelite', name: 'GTElite Wheel Plate', fullName: 'Next Level Racing GTElite Racing Simulator Cockpit, Wheel Plate Edition', series: 'GTElite',
      line: 'Mid-range aluminum profile GT cockpit with a wheel plate.', use: ['home'], commercial: 'ask', tags: [],
      handle: 'gtelite-racing-simulator-cockpit-wheel-plate-edition', variants: [],
      media: nlrImgs('gtelite-racing-simulator-cockpit-wheel-plate-edition', 'GTElite Wheel Plate Edition', [
        [0, 'with a seat, wheel and pedals'],
        [5, 'three-quarter view'],
        [6, 'from behind the seat'],
        [2, 'the frame on its own'],
        [4, 'the frame, side view'],
      ]),
      specs: {
        space: [
          S('Size', 'L 148 x W 82.5 x H 86.5 cm (58.3 x 32.5 x 34.1 in)', GTE),
          S('Driver height', '120 to 210 cm (4 ft to 6 ft 9 in)', GTE),
          S('Max user weight', '150 kg (330 lb)', GTE),
          S('Weight', '34.5 kg (76 lb)', GTE),
        ],
        motion: [S('Motion', 'Works with Motion Plus Platform out of the box; Motion Platform V3 and Traction Plus with the Elite Motion Adaptor Upgrade Kit', GTE)],
        controls: [
          S('Wheel plate', 'For bottom-mounted wheel bases, such as Logitech, Thrustmaster, Fanatec CSL and CSL DD', GTE),
          S('Adjustment', 'Pedal plate height, angle and distance; seat slider', GTE),
        ],
        included: [
          S('In the box', 'GTElite frame; seat brackets; shifter and handbrake plate; tool holder, Allen keys and spirit level; height-adjustable feet; cable clips; Buttkicker Gamer 2 adaptor; mounting bolts', GTE),
          S('Frame', 'Black anodized aluminum profile with carbon steel parts', GTE),
        ],
      },
    },
  ],
  common: {
    delivery: [
      S('Ships', 'Within 5 business days, from the US', NLR_SHIP),
      S('Transit', 'Arrives 2 to 4 business days after it leaves. No import fees.', NLR_SHIP),
      S('Shipping cost', 'Shown at checkout', NLR_SHIP),
      S('Condition', 'New and factory sealed, insured and tracked', NLR_SHIP),
    ],
  },
};

export const BRANDS = [vrx, dof, trak, nlr];
