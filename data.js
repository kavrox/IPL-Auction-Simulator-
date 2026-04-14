// ==============================
// TEAMS / FRANCHISES
// ==============================
const FRANCHISES = [
  { id: 'csk',  name: 'Chennai Super Kings',    abbr: 'CSK',  emoji: '🦁', color: '#f5c518', style: 'balanced' },
  { id: 'mi',   name: 'Mumbai Indians',          abbr: 'MI',   emoji: '🔵', color: '#004ba0', style: 'aggressive' },
  { id: 'rcb',  name: 'Royal Challengers',       abbr: 'RCB',  emoji: '🔴', color: '#cc0000', style: 'aggressive' },
  { id: 'kkr',  name: 'Kolkata Knight Riders',   abbr: 'KKR',  emoji: '💜', color: '#3a225d', style: 'balanced' },
  { id: 'srh',  name: 'Sunrisers Hyderabad',     abbr: 'SRH',  emoji: '🟠', color: '#ff6b35', style: 'conservative' },
  { id: 'dc',   name: 'Delhi Capitals',          abbr: 'DC',   emoji: '🔷', color: '#0078bc', style: 'balanced' },
  { id: 'pbks', name: 'Punjab Kings',             abbr: 'PBKS', emoji: '🦅', color: '#ed1c24', style: 'aggressive' },
  { id: 'rr',   name: 'Rajasthan Royals',        abbr: 'RR',   emoji: '🌸', color: '#fe5692', style: 'conservative' },
  { id: 'gt',   name: 'Gujarat Titans',          abbr: 'GT',   emoji: '⚡', color: '#1c2c5b', style: 'conservative' },
  { id: 'lsg',  name: 'Lucknow Super Giants',    abbr: 'LSG',  emoji: '🦅', color: '#45c4f5', style: 'balanced' },
];

// ==============================
// PLAYERS
// photo = local file path (generated AI images)
// if photo is null, the SVG avatar generator will kick in
// ==============================
const PLAYERS = [
  // Batters
  {
    id: 1, name: 'Virat Kohli', role: 'BAT', country: '🇮🇳',
    sub: 'Right-hand Bat · Delhi', emoji: '👑', base: 200,
    photo: 'players/virat.png',
    stats: { matches: 237, avg: 36.2, sr: 130.1 }
  },
  {
    id: 2, name: 'Rohit Sharma', role: 'BAT', country: '🇮🇳',
    sub: 'Right-hand Bat · Mumbai', emoji: '🏏', base: 160,
    photo: 'players/rohit.png',
    stats: { matches: 243, avg: 30.3, sr: 130.0 }
  },
  {
    id: 3, name: 'Shubman Gill', role: 'BAT', country: '🇮🇳',
    sub: 'Right-hand Bat · Punjab', emoji: '⭐', base: 120,
    photo: 'players/shubman.png',
    stats: { matches: 91, avg: 37.8, sr: 133.5 }
  },
  {
    id: 4, name: 'KL Rahul', role: 'BAT', country: '🇮🇳',
    sub: 'Right-hand Bat · Karnataka', emoji: '🎯', base: 110,
    photo: 'players/klrahul.png',
    stats: { matches: 132, avg: 45.0, sr: 133.5 }
  },
  {
    id: 5, name: 'David Warner', role: 'BAT', country: '🇦🇺',
    sub: 'Left-hand Bat · Sydney', emoji: '🦘', base: 75,
    photo: null,   // will use SVG avatar
    stats: { matches: 184, avg: 33.4, sr: 139.9 }
  },
  {
    id: 6, name: 'Faf du Plessis', role: 'BAT', country: '🇿🇦',
    sub: 'Right-hand Bat · Cape Town', emoji: '🦁', base: 70,
    photo: 'players/faf.png',
    stats: { matches: 133, avg: 33.9, sr: 136.2 }
  },
  {
    id: 7, name: 'Quinton de Kock', role: 'WK', country: '🇿🇦',
    sub: 'Left-hand WK · Durban', emoji: '🧤', base: 100,
    photo: 'players/dekock.png',
    stats: { matches: 107, avg: 29.7, sr: 131.4 }
  },
  {
    id: 8, name: 'Ishan Kishan', role: 'WK', country: '🇮🇳',
    sub: 'Left-hand WK · Jharkhand', emoji: '⚡', base: 130,
    photo: 'players/ishan.png',
    stats: { matches: 105, avg: 32.3, sr: 136.8 }
  },

  // All-rounders
  {
    id: 9, name: 'Hardik Pandya', role: 'ALL', country: '🇮🇳',
    sub: 'Right-hand All-rounder', emoji: '💪', base: 150,
    photo: 'players/hardik.png',
    stats: { matches: 115, avg: 28.4, sr: 147.8 }
  },
  {
    id: 10, name: 'Ben Stokes', role: 'ALL', country: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
    sub: 'Left-hand All-rounder · Durham', emoji: '🦁', base: 125,
    photo: 'players/stokes.png',
    stats: { matches: 43, avg: 26.2, sr: 124.7 }
  },
  {
    id: 11, name: 'Andre Russell', role: 'ALL', country: '🇯🇲',
    sub: 'Right-hand All-rounder · Kingston', emoji: '💥', base: 100,
    photo: 'players/russell.png',
    stats: { matches: 114, avg: 29.2, sr: 177.8 }
  },
  {
    id: 12, name: 'Marcus Stoinis', role: 'ALL', country: '🇦🇺',
    sub: 'Right-hand All-rounder', emoji: '🦅', base: 80,
    photo: 'players/stoinis.png',
    stats: { matches: 80, avg: 25.6, sr: 148.0 }
  },
  {
    id: 13, name: 'Ravindra Jadeja', role: 'ALL', country: '🇮🇳',
    sub: 'Left-hand All-rounder · Saurashtra', emoji: '⚔️', base: 140,
    photo: 'players/jadeja.png',
    stats: { matches: 236, avg: 26.1, sr: 127.5 }
  },
  {
    id: 14, name: 'Axar Patel', role: 'ALL', country: '🇮🇳',
    sub: 'Left-hand All-rounder · Gujarat', emoji: '🎯', base: 90,
    photo: null,    // will use SVG avatar
    stats: { matches: 116, avg: 21.5, sr: 141.0 }
  },
  {
    id: 15, name: 'Glenn Maxwell', role: 'ALL', country: '🇦🇺',
    sub: 'Right-hand All-rounder', emoji: '🌪️', base: 110,
    photo: null,    // will use SVG avatar
    stats: { matches: 119, avg: 22.1, sr: 154.8 }
  },

  // Bowlers
  {
    id: 16, name: 'Jasprit Bumrah', role: 'BOWL', country: '🇮🇳',
    sub: 'Right-arm Fast · Gujarat', emoji: '🚀', base: 180,
    photo: 'players/bumrah.png',
    stats: { matches: 135, avg: 23.1, sr: 15.1 }
  },
  {
    id: 17, name: 'Rashid Khan', role: 'BOWL', country: '🇦🇫',
    sub: 'Leg Spin · Afghanistan', emoji: '🐍', base: 150,
    photo: 'players/rashid.png',
    stats: { matches: 122, avg: 20.4, sr: 16.9 }
  },
  {
    id: 18, name: 'Yuzvendra Chahal', role: 'BOWL', country: '🇮🇳',
    sub: 'Leg Spin · Haryana', emoji: '🎩', base: 60,
    photo: 'players/chahal.png',
    stats: { matches: 143, avg: 23.3, sr: 18.8 }
  },
  {
    id: 19, name: 'Pat Cummins', role: 'BOWL', country: '🇦🇺',
    sub: 'Right-arm Fast · NSW', emoji: '⚡', base: 120,
    photo: 'players/cummins.png',
    stats: { matches: 71, avg: 33.9, sr: 16.8 }
  },
  {
    id: 20, name: 'Mohammed Siraj', role: 'BOWL', country: '🇮🇳',
    sub: 'Right-arm Fast · Hyderabad', emoji: '🌪️', base: 100,
    photo: 'players/siraj.png',
    stats: { matches: 93, avg: 29.3, sr: 18.5 }
  },
];
