// Tuning for Gobble Run: the turkey's escape from the farm to the forest.
// One file holds every number that shapes the run, so balance lives here.
export const VIEW = { width: 960, height: 540 };
export const GROUND_Y = 470;
export const TURKEY_X = 180;
export const GOAL_METRES = 800;
export const PX_PER_METRE = 50;
export const STEP = 1 / 60;
export const LIVES = 3;

export const PLAYER = {
  width: 64,
  height: 56,
  jumpVelocity: -950,
  gravity: 2300,
  duckHeight: 34,
  // The turkey's top speed grows as the run goes on; the base is what it starts at.
  baseSpeed: 250,
  speedPerMetre: 0.16,
  maxSpeed: 430,
  stumbleSlow: 0.55,
};

// The farmer starts this far behind the turkey, in pixels. A hit lets him
// gain ground; clean running and corn push him back. Gap <= 0 means caught.
export const FARMER = {
  startGap: 130,
  hitGain: 38,
  cleanPerMetre: 0.09,
  cornPush: 3,
};

export const SCORE = { corn: 10, metre: 1 };

// Stages of the escape: the farmyard, the barn, then the kitchen. Each stage
// has its own palette, its own hazards and its own spawn rhythm.
export const STAGES = [
  {
    name: 'THE FARMYARD',
    from: 0,
    sky: ['#ffd98a', '#fff3cf'],
    ground: '#c98f4e',
    grass: '#7fae4c',
    hazards: ['fence', 'hay', 'puddle'],
    spawnEvery: [1.5, 1.15],
  },
  {
    name: 'THE BARN',
    from: 250,
    sky: ['#e8a56b', '#f7dcb0'],
    ground: '#8a5a33',
    grass: '#a8763e',
    hazards: ['fence', 'hay', 'puddle', 'knife'],
    spawnEvery: [1.3, 1.0],
  },
  {
    name: 'THE KITCHEN',
    from: 550,
    sky: ['#f2b8a0', '#ffe9d6'],
    ground: '#b08968',
    grass: '#c08552',
    hazards: ['fence', 'hay', 'oven', 'knife'],
    spawnEvery: [1.1, 0.85],
  },
];

export const BEST_KEY = 'gobble-run-best-metres';
