(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const context = canvas.getContext("2d", { alpha: false });
  const mobileLandscape = window.matchMedia("(pointer: coarse) and (orientation: landscape)");
  const BASE_WIDTH = 1280;
  const BASE_HEIGHT = 720;
  const INTRO_DURATION_MS = 3000;
  const INTRO_SKIP_DELAY_MS = 3000;
  const INTRO_EXIT_DURATION_MS = 900;
  const LEVEL_TRANSITION_DURATION_MS = 3600;
  const ENDING_REVEAL_START_MS = 2800;
  const ENDING_TITLE_DELAY_MS = 4100;
  const ENDING_QUOTE_DELAY_MS = 5900;
  const ENDING_END_DELAY_MS = 8100;
  const ENDING_BUTTONS_DELAY_MS = 10400;
  const SAVE_KEY = "lostExplorer.campaign.v2";
  const LEGACY_SAVE_KEY = "lostExplorer.level1.v1";
  const PLAYER_WIDTH = 30;
  const PLAYER_HEIGHT = 72;
  const PLAYER_HITBOX_WIDTH = 32;
  const PLAYER_HITBOX_HEIGHT = 68;
  const GRAVITY = 1120;
  const PLAYER_SPEED = 245;
  const PLAYER_JUMP = 360;
  const platform = (id, x, y, width, type, checkpoint, motion) => ({
    id, x, baseX: x, y, baseY: y, width, thickness: type === "ground" ? 48 : 28,
    type: type || "stone", checkpoint: checkpoint === true, motion: motion || null,
    currentX: x, previousY: y, collapseTimer: 0, hiddenUntil: 0
  });
  const makeArtifact = (id, name, kind, x, y, platformId, history) => ({
    id, name, kind, x, y, platformId, history, phase: x / 150, collected: false, revealed: false
  });
  const makeClue = (id, title, symbol, kind, x, y, artifactId, translation) => ({
    id, title, symbol, kind, x, y, artifactId, translation, range: 88, discovered: false
  });
  const levelBlueprints = {
    1: {
      title: "The Sunken Sanctum",
      introTitle: "THE SUNKEN SANCTUM",
      introSubtitle: "Beneath the roots, an ancient world is waking.",
      introKicker: "PROLOGUE · LEVEL 01",
      introCaption: "THE JUNGLE HAS KEPT THIS SECRET FOR CENTURIES.",
      selectionTagline: "Buried ruins awaken beneath a forgotten jungle.",
      selectionHeading: "The sanctum waits below.",
      worldWidth: 5600,
      speed: PLAYER_SPEED,
      jump: PLAYER_JUMP + 24,
      gateX: 5200,
      gateY: 430,
      sequenceOrder: ["sun-disc", "jade-guardian", "amber-shard"],
      platforms: [
        platform("l1-start", 0, 610, 950, "ground", true),
        platform("l1-broken-bridge-a", 1010, 570, 190, "broken"),
        platform("l1-step-a", 1245, 525, 150, "stone"),
        platform("l1-moving-a", 1435, 565, 145, "moving", false, { axis: "x", amplitude: 70, speed: .85, phase: .4 }),
        platform("l1-ledge-a", 1650, 510, 155, "stone"),
        platform("sun-disc-pedestal", 1860, 470, 115, "pedestal"),
        platform("l1-broken-bridge-b", 2040, 535, 190, "broken"),
        platform("l1-step-b", 2290, 490, 125, "stone"),
        platform("l1-moving-b", 2480, 560, 130, "moving", false, { axis: "x", amplitude: 95, speed: 1.05, phase: 1.3 }),
        platform("jade-guardian-pedestal", 2640, 520, 120, "pedestal"),
        platform("l1-checkpoint-a", 2910, 545, 180, "checkpoint", true),
        platform("l1-step-c", 3150, 495, 120, "stone"),
        platform("l1-broken-bridge-c", 3350, 550, 180, "broken"),
        platform("amber-shard-pedestal", 3550, 510, 120, "pedestal"),
        platform("l1-moving-c", 3800, 545, 150, "moving", false, { axis: "x", amplitude: 75, speed: 1.15, phase: 2.4 }),
        platform("l1-step-d", 4025, 505, 110, "crumbling"),
        platform("l1-far-court", 4200, 610, 1200, "ground", true)
      ],
      artifacts: [
        makeArtifact("sun-disc", "Carved Sun Disc", "disc", 1918, 438, "sun-disc-pedestal", "The first sunrise was carved into this disk before the sanctum was sealed. Its rays mark the oldest passage through the temple."),
        makeArtifact("jade-guardian", "Jade Guardian", "idol", 2700, 488, "jade-guardian-pedestal", "A guardian figure cut from river jade. Its worn base records the names of those who kept watch over the flooded court."),
        makeArtifact("amber-shard", "Amber Shard", "shard", 3610, 478, "amber-shard-pedestal", "A fragment of ancient amber containing a golden leaf. The inscription calls it the final light carried into the sanctum.")
      ],
      clues: [
        makeClue("sun-gate", "The Sun Gate", "☼", "gate", 1695, 480, "sun-disc", "The Sun comes first. The raised western stones lead to the first relic; the lower floodline hides no safe passage."),
        makeClue("floodline", "The Floodline", "≋", "water", 2525, 530, "jade-guardian", "The Guardian follows the Sun. Look above the floodline, where a high stone watches over the broken bridge."),
        makeClue("split-roots", "The Split Roots", "ᚣ", "roots", 3385, 520, "amber-shard", "Ember is last. Cross the split roots and climb to the final altar beyond the eastern path.")
      ],
      hazards: []
    },
    2: {
      title: "The Veiled Ziggurat",
      introTitle: "THE VEILED ZIGGURAT",
      introSubtitle: "Beyond the clouds, a forgotten civilization guards its hidden ascent.",
      introKicker: "PROLOGUE · LEVEL 02",
      introCaption: "CONCEALED ARCHITECTURE BENDS ABOVE THE LOST MOUNTAIN.",
      selectionTagline: "Hidden stairs rise through the ruins of a concealed civilization.",
      selectionHeading: "Ascend where stone remembers.",
      worldWidth: 6850,
      speed: PLAYER_SPEED + 12,
      jump: PLAYER_JUMP + 30,
      gateX: 6540,
      gateY: 420,
      sequenceOrder: ["moon-circlet", "storm-vessel", "jade-heart"],
      platforms: [
        platform("l2-start", 0, 610, 850, "ground", true),
        platform("l2-bridge-a", 890, 575, 155, "broken"),
        platform("l2-step-a", 1085, 535, 130, "stone"),
        platform("l2-moving-a", 1260, 555, 130, "moving", false, { axis: "x", amplitude: 35, speed: 1.2, phase: .2 }),
        platform("l2-step-b", 1445, 510, 130, "stone"),
        platform("l2-moon-pedestal", 1630, 465, 115, "pedestal"),
        platform("l2-crumble-a", 1800, 510, 130, "crumbling"),
        platform("l2-moving-b", 1985, 545, 125, "moving", false, { axis: "y", amplitude: 16, speed: 1, phase: .8 }),
        platform("l2-bridge-b", 2170, 520, 145, "broken"),
        platform("l2-step-c", 2370, 475, 120, "stone"),
        platform("l2-checkpoint-a", 2575, 550, 180, "checkpoint", true),
        platform("l2-step-d", 2850, 510, 135, "stone"),
        platform("l2-storm-pedestal", 3050, 465, 115, "pedestal"),
        platform("l2-moving-c", 3240, 520, 130, "moving", false, { axis: "x", amplitude: 35, speed: 1.2, phase: 1.5 }),
        platform("l2-bridge-c", 3430, 485, 145, "broken"),
        platform("l2-crumble-b", 3650, 535, 115, "crumbling"),
        platform("l2-step-e", 3840, 485, 125, "stone"),
        platform("l2-checkpoint-b", 4040, 550, 175, "checkpoint", true),
        platform("l2-step-f", 4290, 510, 125, "stone"),
        platform("l2-moving-d", 4480, 550, 125, "moving", false, { axis: "x", amplitude: 28, speed: 1.25, phase: 2.1 }),
        platform("l2-heart-pedestal", 4650, 500, 115, "pedestal"),
        platform("l2-bridge-d", 4860, 520, 145, "broken"),
        platform("l2-crumble-c", 5060, 550, 120, "crumbling"),
        platform("l2-step-g", 5260, 505, 115, "stone"),
        platform("l2-moving-e", 5450, 550, 125, "moving", false, { axis: "x", amplitude: 35, speed: 1.35, phase: 3 }),
        platform("l2-approach", 5660, 610, 330, "ground", true),
        platform("l2-final-step", 5960, 550, 120, "stone"),
        platform("l2-gate-court", 6180, 610, 670, "ground", true)
      ],
      artifacts: [
        makeArtifact("moon-circlet", "Moon Circlet", "disc", 1688, 433, "l2-moon-pedestal", "This pale silver-gold circlet was worn by the ziggurat's night-watchers. Its inner band records the first phase of the mountain calendar."),
        makeArtifact("storm-vessel", "Storm Vessel", "shard", 3108, 433, "l2-storm-pedestal", "A sealed vessel that still hums before the rain. The etched spiral describes the storm that hid the upper stairs."),
        makeArtifact("jade-heart", "Jade Heart", "idol", 4708, 468, "l2-heart-pedestal", "A green stone heart held by a tiny guardian. Its inscription names it as the final offering to the summit gate.")
      ],
      clues: [
        makeClue("l2-moon-clue", "The Night Calendar", "☼", "gate", 1660, 455, "moon-circlet", "The Moon Circlet rests on the narrow ledge. Its light begins the offering sequence."),
        makeClue("l2-storm-clue", "The Storm Record", "≋", "water", 3075, 455, "storm-vessel", "After the Moon comes the Storm Vessel. Search above the moving bridge, where rainwater once gathered."),
        makeClue("l2-heart-clue", "The Summit Vow", "ᚣ", "roots", 4690, 480, "jade-heart", "The Jade Heart is last. The summit path narrows, but the guardian's mark remains above the clouds.")
      ],
      hazards: [
        { x: 1500, y: 335, width: 30, height: 18, axis: "x", amplitude: 22, speed: 1.15, phase: .2 },
        { x: 3490, y: 340, width: 30, height: 18, axis: "y", amplitude: 16, speed: 1.2, phase: 1.2 },
        { x: 4915, y: 340, width: 32, height: 18, axis: "x", amplitude: 25, speed: 1.3, phase: 2.1 },
        { x: 4390, y: 400, width: 30, height: 18, axis: "x", amplitude: 26, speed: 1.35, phase: .6 },
        { x: 5385, y: 395, width: 30, height: 18, axis: "x", amplitude: 28, speed: 1.45, phase: 2.4 }
      ]
    },
    3: {
      title: "The Obsidian Canopy",
      introTitle: "THE OBSIDIAN CANOPY",
      introSubtitle: "Within the dark canopy, ancient mysteries watch from every branch.",
      introKicker: "PROLOGUE · LEVEL 03",
      introCaption: "THE DEEP JUNGLE CONCEALS ONE FINAL DISCOVERY.",
      selectionTagline: "Cross the obsidian treeline and uncover the jungle's last secret.",
      selectionHeading: "Face the mysteries of the crown.",
      worldWidth: 8050,
      speed: PLAYER_SPEED + 20,
      jump: PLAYER_JUMP + 16,
      gateX: 7740,
      gateY: 410,
      sequenceOrder: ["ember-eye", "root-crown", "obsidian-seal"],
      platforms: [
        platform("l3-start", 0, 610, 760, "ground", true),
        platform("l3-bridge-a", 850, 565, 95, "broken"),
        platform("l3-step-a", 1020, 510, 76, "stone"),
        platform("l3-moving-a", 1185, 560, 78, "moving", false, { axis: "y", amplitude: 54, speed: 2, phase: .4 }),
        platform("l3-step-b", 1360, 495, 74, "stone"),
        platform("l3-crumble-a", 1525, 550, 78, "crumbling"),
        platform("l3-bridge-b", 1700, 505, 88, "broken"),
        platform("l3-moving-b", 1880, 555, 76, "moving", false, { axis: "x", amplitude: 110, speed: 2.2, phase: .7 }),
        platform("l3-ember-pedestal", 2090, 500, 74, "pedestal"),
        platform("l3-bridge-c", 2260, 500, 90, "broken"),
        platform("l3-step-c", 2440, 455, 74, "stone"),
        platform("l3-checkpoint-a", 2610, 550, 120, "checkpoint", true),
        platform("l3-moving-c", 2820, 500, 74, "moving", false, { axis: "y", amplitude: 55, speed: 2.35, phase: 1.2 }),
        platform("l3-crumble-b", 3000, 555, 72, "crumbling"),
        platform("l3-bridge-d", 3170, 495, 85, "broken"),
        platform("l3-step-d", 3350, 445, 74, "stone"),
        platform("l3-moving-d", 3520, 520, 75, "moving", false, { axis: "x", amplitude: 120, speed: 2.5, phase: 1.7 }),
        platform("l3-crown-pedestal", 3740, 470, 74, "pedestal"),
        platform("l3-bridge-e", 3910, 480, 86, "broken"),
        platform("l3-checkpoint-b", 4090, 550, 120, "checkpoint", true),
        platform("l3-step-e", 4300, 495, 72, "stone"),
        platform("l3-moving-e", 4475, 545, 75, "moving", false, { axis: "y", amplitude: 60, speed: 2.6, phase: 2.2 }),
        platform("l3-bridge-f", 4650, 490, 82, "broken"),
        platform("l3-seal-pedestal", 4830, 435, 76, "pedestal"),
        platform("l3-crumble-c", 5000, 500, 75, "crumbling"),
        platform("l3-moving-f", 5170, 550, 72, "moving", false, { axis: "x", amplitude: 125, speed: 2.8, phase: 2.8 }),
        platform("l3-bridge-g", 5370, 495, 82, "broken"),
        platform("l3-step-f", 5550, 445, 72, "stone"),
        platform("l3-checkpoint-c", 5720, 550, 120, "checkpoint", true),
        platform("l3-moving-g", 5930, 500, 72, "moving", false, { axis: "y", amplitude: 62, speed: 3, phase: 3.2 }),
        platform("l3-bridge-h", 6110, 550, 80, "broken"),
        platform("l3-final-route", 6290, 610, 900, "ground", true),
        platform("l3-gate-step", 7240, 555, 125, "stone"),
        platform("l3-gate-court", 7430, 610, 620, "ground", true)
      ],
      artifacts: [
        makeArtifact("ember-eye", "Ember Eye", "shard", 2127, 468, "l3-ember-pedestal", "A red-gold lens set in dark glass. The final keepers used its reflection to navigate the canopy during lightning storms."),
        makeArtifact("root-crown", "Root Crown", "idol", 3777, 438, "l3-crown-pedestal", "A crown of braided jade and petrified wood. Its tiny runes name the oldest tree as the keeper of the second key."),
        makeArtifact("obsidian-seal", "Obsidian Seal", "disc", 4868, 403, "l3-seal-pedestal", "A black volcanic seal with a bright edge. It is the final relic and bears the mark of the canopy's last gate.")
      ],
      clues: [
        makeClue("l3-ember-clue", "The Lightning Chronicle", "☼", "gate", 1850, 510, "ember-eye", "The Ember Eye begins the final sequence. It waits on a small pedestal beyond the first storm bridge."),
        makeClue("l3-crown-clue", "The Canopy Roots", "≋", "water", 3530, 475, "root-crown", "The Root Crown follows the Ember Eye. Search high where the ancient roots cross the narrow sky path."),
        makeClue("l3-seal-clue", "The Last Keeper", "ᚣ", "roots", 4630, 455, "obsidian-seal", "The Obsidian Seal is last. Its dark pedestal lies beyond the final split in the canopy.")
      ],
      hazards: [
        { x: 1260, y: 400, width: 45, height: 42, axis: "x", amplitude: 90, speed: 2.7, phase: .2 },
        { x: 2700, y: 465, width: 50, height: 45, axis: "y", amplitude: 60, speed: 2.8, phase: 1 },
        { x: 3470, y: 460, width: 48, height: 42, axis: "x", amplitude: 115, speed: 3, phase: 1.9 },
        { x: 4410, y: 370, width: 30, height: 20, axis: "y", amplitude: 16, speed: 2.8, phase: 2.5 },
        { x: 5500, y: 440, width: 52, height: 45, axis: "x", amplitude: 100, speed: 3.3, phase: 3.1 }
      ]
    }
  };
  const levels = [
    { id: 1, title: levelBlueprints[1].title, available: true },
    { id: 2, title: levelBlueprints[2].title, available: false },
    { id: 3, title: levelBlueprints[3].title, available: false }
  ];
  const camera = { x: BASE_WIDTH / 2, y: BASE_HEIGHT / 2, zoom: 1 };
  const player = {
    x: 180, y: 610, vx: 0, vy: 0, facingX: 1, walkTime: 0, target: null,
    z: 0, verticalVelocity: 0, grounded: true, platformId: "l1-start", jumpRequested: false
  };
  const pressedKeys = new Set();
  let joystickAxis = 0;
  let joystickPointerId = null;
  let joystickSuppressed = false;
  let activeLevel = levelBlueprints[1];
  let artifacts = activeLevel.artifacts.map((artifact) => ({ ...artifact }));
  let platforms = activeLevel.platforms.map((entry) => ({ ...entry, motion: entry.motion && { ...entry.motion } }));
  let hazards = activeLevel.hazards.map((hazard) => ({ ...hazard }));
  let clues = activeLevel.clues.map((clue) => ({ ...clue }));
  let gateSequenceOrder = activeLevel.sequenceOrder.slice();
  let gate = {
    x: activeLevel.gateX, y: activeLevel.gateY, range: 100, sequence: [], solved: false, openProgress: 0,
    animating: false, animationStartedAt: 0, animationStartProgress: 0, pauseStartedAt: 0, opened: false
  };
  const checkpoint = { x: 180, y: 610, platformId: "l1-start", label: "START" };
  const campaign = { version: 2, activeLevel: 1, unlockedLevel: 1, levels: {} };
  const MAX_HEALTH = 5;
  const artifactVisuals = {
    disc: { glow: "255, 216, 127", symbol: "☼" },
    idol: { glow: "161, 206, 145", symbol: "◈" },
    shard: { glow: "255, 177, 91", symbol: "✧" }
  };
  const pickupEffects = [];
  const collisionRects = [];
  const collisionCircles = [];
  const collisionPolygons = [];
  let width = BASE_WIDTH;
  let height = BASE_HEIGHT;
  let pixelRatio = 1;
  let lastTime = 0;
  let motes = [];
  let playerRadius = 10;
  let lastCollisionWasPlatform = false;
  let pickupTimeout = 0;
  let nearbyClue = null;
  let nearbyArtifact = null;
  let nearbyGate = false;
  let activeClue = null;
  let activeArtifact = null;
  let currentLevelId = 1;
  let levelManagerOpen = false;
  let gameStarted = false;
  let gameTransitioning = false;
  let hasStartedGame = false;
  let pendingNewExpedition = false;
  let health = MAX_HEALTH;
  let damageCooldown = 0;
  let gameOver = false;
  let paused = false;
  let journalOpen = false;
  let gatePuzzleOpen = false;
  let levelCompleted = false;
  let victoryDismissed = false;
  let endingCinematic = null;
  let endingPlayed = false;
  let settingsFromPause = false;
  let settings = { reduceMotion: false, showControlHints: true };
  let saveTimeout = 0;
  let saveStatusTimeout = 0;
  let lastSaveError = "";
  let savedProgressAvailable = false;
  let introExitTimeout = 0;
  let introSkipTimeout = 0;
  let introReadyTimeout = 0;
  let levelTransitionTimeout = 0;

  function getSceneScale(w, h) {
    const fitScale = Math.min(w / BASE_WIDTH, h / BASE_HEIGHT);
    return h / w > 1.15 ? Math.max(fitScale, Math.min(w / BASE_WIDTH * 1.6, .48)) : fitScale;
  }

  function updateLevelManagerButton() {
    const currentLevel = levels.find((level) => level.id === currentLevelId);
    const blueprint = levelBlueprints[currentLevelId];
    document.getElementById("level-current").textContent = String(currentLevelId).padStart(2, "0");
    document.getElementById("level-total").textContent = String(levels.length).padStart(2, "0");
    document.getElementById("menu-current-level").textContent = String(currentLevelId).padStart(2, "0");
    document.getElementById("menu-current-title").textContent = currentLevel.title.toUpperCase();
    document.getElementById("chapter-level").textContent = String(currentLevelId).padStart(2, "0");
    document.querySelector("#menu-start-level span").textContent = `BEGIN LEVEL ${String(currentLevelId).padStart(2, "0")}`;
    document.getElementById("menu-start-level").disabled = !currentLevel.available;
    document.getElementById("main-menu-tagline").textContent = blueprint.selectionTagline;
    document.getElementById("menu-level-heading-kicker").textContent =
      `EXPEDITION ${String(currentLevelId).padStart(2, "0")} · CHOOSE YOUR PATH`;
    document.getElementById("menu-level-heading-title").textContent = blueprint.selectionHeading;
    document.getElementById("level-manager-toggle").setAttribute(
      "aria-label",
      `Manage levels. Level ${currentLevelId} of ${levels.length}: ${currentLevel.title}.`
    );
  }

  function updateLevelAvailability() {
    levels.forEach((level) => { level.available = level.id <= campaign.unlockedLevel; });
  }

  function loadLevelDefinition(levelId, restoreSavedProgress) {
    const blueprint = levelBlueprints[levelId];
    if (!blueprint) throw new RangeError(`Unknown expedition level: ${levelId}`);
    pressedKeys.clear();
    currentLevelId = levelId;
    activeLevel = blueprint;
    platforms = blueprint.platforms.map((entry) => ({
      ...entry,
      x: entry.baseX,
      y: entry.baseY,
      currentX: entry.baseX,
      previousY: entry.baseY,
      motion: entry.motion && { ...entry.motion },
      collapseTimer: 0,
      hiddenUntil: 0
    }));
    artifacts = blueprint.artifacts.map((artifact) => ({ ...artifact }));
    clues = blueprint.clues.map((clue) => ({ ...clue }));
    hazards = blueprint.hazards.map((hazard) => ({ ...hazard, currentX: hazard.x, currentY: hazard.y }));
    gateSequenceOrder = blueprint.sequenceOrder.slice();
    gate = {
      x: blueprint.gateX,
      y: blueprint.gateY,
      range: 105,
      sequence: [],
      solved: false,
      openProgress: 0,
      animating: false,
      animationStartedAt: 0,
      animationStartProgress: 0,
      pauseStartedAt: 0,
      opened: false
    };
    const start = platforms.find((entry) => entry.checkpoint) || platforms[0];
    player.x = start.currentX + Math.min(150, start.width * .35);
    player.y = start.y;
    player.vx = 0;
    player.vy = 0;
    player.verticalVelocity = 0;
    player.grounded = true;
    player.platformId = start.id;
    player.jumpRequested = false;
    player.target = null;
    player.z = 0;
    camera.zoom = 1;
    camera.x = BASE_WIDTH / 2;
    camera.y = BASE_HEIGHT / 2;
    checkpoint.x = player.x;
    checkpoint.y = player.y;
    checkpoint.platformId = start.id;
    checkpoint.label = "START";
    levelCompleted = false;
    victoryDismissed = false;
    gameOver = false;
    health = MAX_HEALTH;
    if (restoreSavedProgress) restoreActiveLevelProgress(campaign.levels[levelId]);
    updateLevelAvailability();
    updateLevelManagerButton();
    renderLevelOptions("level-options", selectLevel);
    renderLevelOptions("menu-level-options", selectMenuLevel);
    updateInventoryDisplay();
    updateHealthDisplay();
    updateJournalButton();
    renderJournal();
    updateCheckpointDisplay();
    buildGateOfferings();
  }

  function renderLevelOptions(listId, onSelect) {
    const list = document.getElementById(listId);
    list.replaceChildren();
    levels.forEach((level) => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "level-option";
      option.dataset.levelId = String(level.id);
      option.disabled = !level.available;
      option.setAttribute("aria-pressed", String(level.id === currentLevelId));
      if (level.id === currentLevelId) option.classList.add("is-current");

      const number = document.createElement("span");
      number.className = "level-option-number";
      number.textContent = `LEVEL ${String(level.id).padStart(2, "0")}`;
      const title = document.createElement("strong");
      title.textContent = level.title;
      const status = document.createElement("small");
      status.textContent = level.id === currentLevelId ? "CURRENT LEVEL" : level.available ? "AVAILABLE" : "LOCKED";
      option.append(number, title, status);
      option.addEventListener("click", () => onSelect(level.id));
      list.append(option);
    });
  }

  function showMenuLevelSelection() {
    document.getElementById("main-menu-home").hidden = true;
    document.getElementById("menu-level-screen").hidden = false;
    document.querySelector(`#menu-level-options [data-level-id="${currentLevelId}"]`).focus({ preventScroll: true });
  }

  function showMenuHome() {
    document.getElementById("menu-level-screen").hidden = true;
    document.getElementById("main-menu-home").hidden = false;
    document.getElementById("menu-open-levels").focus({ preventScroll: true });
  }

  function selectMenuLevel(levelId) {
    const level = levels.find((entry) => entry.id === levelId);
    if (!level || !level.available) return;
    currentLevelId = level.id;
    campaign.activeLevel = level.id;
    updateLevelManagerButton();
    renderLevelOptions("level-options", selectLevel);
    renderLevelOptions("menu-level-options", selectMenuLevel);
    document.querySelector(`#menu-level-options [data-level-id="${currentLevelId}"]`).focus({ preventScroll: true });
  }

  function resetIntroductionSequence() {
    if (introExitTimeout) window.clearTimeout(introExitTimeout);
    if (introSkipTimeout) window.clearTimeout(introSkipTimeout);
    if (introReadyTimeout) window.clearTimeout(introReadyTimeout);
    introExitTimeout = 0;
    gameTransitioning = false;
    introSkipTimeout = 0;
    introReadyTimeout = 0;
    document.getElementById("intro-overlay").classList.remove("is-playing", "is-ready", "is-skip-available", "is-exiting");
    document.getElementById("intro-skip-hint").hidden = true;
  }

  function finishIntroduction() {
    const introOverlay = document.getElementById("intro-overlay");
    if (introOverlay.hidden) return;
    if (introSkipTimeout) window.clearTimeout(introSkipTimeout);
    if (introReadyTimeout) window.clearTimeout(introReadyTimeout);
    introSkipTimeout = 0;
    introReadyTimeout = 0;
    beginGame();
  }

  function allowIntroductionSkip() {
    const introOverlay = document.getElementById("intro-overlay");
    if (introOverlay.hidden || !introOverlay.classList.contains("is-playing")) return;
    introSkipTimeout = 0;
    introOverlay.classList.add("is-skip-available");
    document.getElementById("intro-skip-hint").hidden = false;
  }

  function showIntroduction() {
    const blueprint = levelBlueprints[currentLevelId];
    const introOverlay = document.getElementById("intro-overlay");
    resetIntroductionSequence();
    introOverlay.classList.remove("is-level-1", "is-level-2", "is-level-3");
    introOverlay.classList.add(`is-level-${currentLevelId}`);
    document.getElementById("intro-title").textContent = blueprint.introTitle;
    document.getElementById("intro-subtitle").textContent = blueprint.introSubtitle;
    document.getElementById("intro-kicker-text").textContent = blueprint.introKicker;
    document.getElementById("intro-caption").textContent = blueprint.introCaption;
    document.querySelector(".intro-corner-top").textContent = `FIELD NOTE / ${String(currentLevelId).padStart(2, "0")}`;
    document.querySelector(".intro-enter").innerHTML = `${currentLevelId === 1 ? "ENTER THE SANCTUM" : "ENTER LEVEL " + String(currentLevelId).padStart(2, "0")} <span aria-hidden="true">→</span>`;
    document.getElementById("main-menu-overlay").hidden = true;
    document.getElementById("main-menu-home").hidden = false;
    document.getElementById("menu-level-screen").hidden = true;
    introOverlay.classList.add("is-playing");
    introOverlay.hidden = false;
    introOverlay.focus({ preventScroll: true });
    introReadyTimeout = window.setTimeout(finishIntroduction, INTRO_DURATION_MS);
  }

  function startNewExpedition() {
    endingCinematic = null;
    endingPlayed = false;
    document.getElementById("ending-cinematic").hidden = true;
    loadLevelDefinition(currentLevelId, false);
    pendingNewExpedition = true;
    campaign.activeLevel = currentLevelId;
    campaign.pendingNewExpedition = true;
    saveLevelOneProgress();
    gameOver = false;
    document.getElementById("gameover-overlay").hidden = true;
    showIntroduction();
  }

  function handleStartButton() {
    if (hasStartedGame) {
      beginGame();
      return;
    }
    startNewExpedition();
  }

  function finishGameTransition() {
    introExitTimeout = 0;
    const introOverlay = document.getElementById("intro-overlay");
    resetIntroductionSequence();
    introOverlay.hidden = true;
    canvas.focus({ preventScroll: true });
    refreshNearbyClue();
  }

  function beginGame() {
    if (gameStarted) return;
    const introOverlay = document.getElementById("intro-overlay");
    const introWasVisible = !introOverlay.hidden;
    const introWasReady = introOverlay.classList.contains("is-ready");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (pendingNewExpedition) {
      resetExpeditionFindings();
      pendingNewExpedition = false;
    }
    resetIntroductionSequence();
    gameStarted = true;
    hasStartedGame = true;
    document.querySelector(".game-shell").classList.add("is-playing-level");
    updateCheckpointDisplay();
    pressedKeys.clear();
    document.getElementById("main-menu-overlay").hidden = true;
    document.getElementById("main-menu-home").hidden = false;
    document.getElementById("menu-level-screen").hidden = true;
    if (introWasVisible && !reduceMotion) {
      introOverlay.classList.add("is-exiting");
      if (introWasReady) introOverlay.classList.add("is-ready");
      gameTransitioning = true;
      introExitTimeout = window.setTimeout(finishGameTransition, INTRO_EXIT_DURATION_MS);
    } else {
      introOverlay.hidden = true;
      if (!reduceMotion) {
        const gameShell = document.querySelector(".game-shell");
        gameShell.classList.remove("is-entering-game");
        void gameShell.offsetWidth;
        gameShell.classList.add("is-entering-game");
        gameTransitioning = true;
        introExitTimeout = window.setTimeout(() => {
          introExitTimeout = 0;
          gameTransitioning = false;
          gameShell.classList.remove("is-entering-game");
          canvas.focus({ preventScroll: true });
          refreshNearbyClue();
        }, INTRO_EXIT_DURATION_MS);
      } else {
      canvas.focus({ preventScroll: true });
      }
    }
    updateInventoryDisplay();
    updateHealthDisplay();
    saveLevelOneProgress();
    if (gate.solved && !gate.opened && !gameTransitioning) beginGateOpening();
    if (gameOver) {
      document.getElementById("gameover-overlay").hidden = false;
      document.getElementById("gameover-restart").focus({ preventScroll: true });
    }
    refreshNearbyClue();
  }

  function openMainMenu() {
    resetIntroductionSequence();
    if (levelTransitionTimeout) window.clearTimeout(levelTransitionTimeout);
    levelTransitionTimeout = 0;
    gameStarted = false;
    gameTransitioning = false;
    endingCinematic = null;
    document.getElementById("ending-cinematic").hidden = true;
    document.getElementById("level-transition").hidden = true;
    document.querySelector(".game-shell").classList.remove("is-playing-level");
    updateCheckpointDisplay();
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    pressedKeys.clear();
    if (levelManagerOpen) closeLevelManager(false);
    if (activeClue) {
      activeClue = null;
      document.getElementById("clue-overlay").hidden = true;
    }
    activeArtifact = null;
    document.getElementById("intro-overlay").hidden = true;
    document.getElementById("gameover-overlay").hidden = true;
    document.getElementById("relic-inspection-overlay").hidden = true;
    document.getElementById("main-menu-overlay").hidden = false;
    document.getElementById("main-menu-home").hidden = false;
    document.getElementById("menu-level-screen").hidden = true;
    document.getElementById("menu-start-game").textContent = hasStartedGame ? "RESUME EXPEDITION" : "START EXPEDITION";
    refreshNearbyClue();
    document.getElementById("menu-start-game").focus({ preventScroll: true });
  }

  function openLevelManager() {
    if (levelManagerOpen) return;
    levelManagerOpen = true;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    pressedKeys.clear();
    document.getElementById("level-manager").hidden = false;
    document.getElementById("level-manager-toggle").setAttribute("aria-expanded", "true");
    document.querySelector(`[data-level-id="${currentLevelId}"]`).focus({ preventScroll: true });
  }

  function closeLevelManager(restoreFocus) {
    if (!levelManagerOpen) return;
    levelManagerOpen = false;
    document.getElementById("level-manager").hidden = true;
    document.getElementById("level-manager-toggle").setAttribute("aria-expanded", "false");
    if (restoreFocus) document.getElementById("level-manager-toggle").focus({ preventScroll: true });
  }

  function selectLevel(levelId) {
    const level = levels.find((entry) => entry.id === levelId);
    if (!level || !level.available) return;
    currentLevelId = level.id;
    campaign.activeLevel = level.id;
    updateLevelManagerButton();
    renderLevelOptions("level-options", selectLevel);
    renderLevelOptions("menu-level-options", selectMenuLevel);
    closeLevelManager(true);
    startNewExpedition();
  }

  function resize() {
    const bounds = canvas.getBoundingClientRect();
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = bounds.width;
    height = bounds.height;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    playerRadius = 11;
    camera.x = Math.max(BASE_WIDTH / 2, Math.min(activeLevel.worldWidth - BASE_WIDTH / 2, player.x));
    camera.y = Math.max(BASE_HEIGHT / 2, Math.min(BASE_HEIGHT / 2, player.y));
    motes = Array.from({ length: Math.max(22, Math.round(width / 30)) }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      drift: 5 + Math.random() * 11,
      phase: Math.random() * Math.PI * 2,
      size: .7 + Math.random() * 1.8
    }));
  }

  function updatePlayerRadius() {
    playerRadius = 11;
  }

  function buildCollisionMap() {
    const scale = getSceneScale(width, height);
    const templeX = width * .57;
    const templeY = height * .25;
    const toRect = (left, top, right, bottom) => ({
      left: templeX + left * scale,
      top: templeY + top * scale,
      right: templeX + right * scale,
      bottom: templeY + bottom * scale
    });
    const toPolygon = (points) => points.map(([x, y]) => ({
      x: templeX + x * scale,
      y: templeY + y * scale
    }));

    updatePlayerRadius();
    collisionRects.length = 0;
    collisionRects.push(
      toRect(-224, 75, -88, 350),
      toRect(88, 75, 224, 350),
      toRect(-275, 204, -165, 373),
      toRect(218, 204, 316, 373)
    );
    if (currentLevelId === 1) {
      const routeScale = getSceneScale(width, height);
      const rootBlockerX = width * .81;
      const rootBlockerY = height * .85;
      const rubbleBlockerX = width * .18;
      const rubbleBlockerY = height * .755;
      collisionRects.push(
        {
          left: rootBlockerX - 94 * routeScale,
          top: rootBlockerY - 22 * routeScale,
          right: rootBlockerX + 94 * routeScale,
          bottom: rootBlockerY + 17 * routeScale
        },
        {
          left: rubbleBlockerX - 61 * routeScale,
          top: rubbleBlockerY - 19 * routeScale,
          right: rubbleBlockerX + 61 * routeScale,
          bottom: rubbleBlockerY + 15 * routeScale
        }
      );
    }

    collisionPolygons.length = 0;
    collisionPolygons.push(
      toPolygon([[-180, 359], [-296, 378], [-380, 400], [-380, 423], [-239, 407], [-180, 386]]),
      toPolygon([[180, 359], [296, 378], [380, 400], [380, 423], [239, 407], [180, 386]])
    );

    collisionCircles.length = 0;
    collisionCircles.push(
      { x: width * .03, y: height * .79, radius: 78 },
      { x: width * .94, y: height * .77, radius: 88 },
      { x: templeX - 302 * scale, y: templeY + 381 * scale, radius: 17 * scale },
      { x: templeX + 302 * scale, y: templeY + 381 * scale, radius: 17 * scale }
    );
  }

  function getPlayerBounds() {
    return {
      minX: PLAYER_HITBOX_WIDTH / 2,
      maxX: activeLevel.worldWidth - PLAYER_HITBOX_WIDTH / 2,
      minY: 0,
      maxY: BASE_HEIGHT + 180
    };
  }

  function drawBackground(ctx, w, h, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#17271f");
    sky.addColorStop(.42, "#43513a");
    sky.addColorStop(.72, "#786b45");
    sky.addColorStop(1, "#263226");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(w * .54, h * .38, 4, w * .54, h * .38, w * .48);
    glow.addColorStop(0, "rgba(228, 191, 111, .36)");
    glow.addColorStop(.35, "rgba(188, 165, 98, .15)");
    glow.addColorStop(1, "rgba(170, 150, 90, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 7; i++) {
      const x = w * (.37 + i * .055);
      ctx.save();
      ctx.translate(x, h * .05);
      ctx.rotate((i - 3) * .035);
      const beam = ctx.createLinearGradient(0, 0, -w * .14, h * .84);
      beam.addColorStop(0, "rgba(243, 211, 143, .075)");
      beam.addColorStop(1, "rgba(243, 211, 143, 0)");
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(-w * .012, 0);
      ctx.lineTo(w * .017, 0);
      ctx.lineTo(w * .17, h);
      ctx.lineTo(-w * .16, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    drawDistantTrees(ctx, w, h);
    drawGround(ctx, w, h);
    drawRuins(ctx, w, h, time);
  }

  function drawDistantTrees(ctx, w, h) {
    const silhouettes = [
      [.01, .53, .25, "#1a2c22"], [.14, .46, .18, "#203326"],
      [.74, .48, .19, "#203326"], [.88, .43, .23, "#192b21"],
      [.34, .43, .13, "#29392b"], [.61, .44, .16, "#29392b"]
    ];
    silhouettes.forEach(([x, y, radius, color], index) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(w * x, h * y, w * radius, h * (.22 + (index % 2) * .06), 0, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = "#18271e";
    for (let i = 0; i < 11; i++) {
      const x = w * (i / 10);
      const trunkWidth = w * (.009 + (i % 3) * .003);
      ctx.beginPath();
      ctx.moveTo(x - trunkWidth * 2, h * .15);
      ctx.quadraticCurveTo(x + w * .03, h * .31, x + trunkWidth, h * .69);
      ctx.lineTo(x - trunkWidth * 1.5, h * .69);
      ctx.quadraticCurveTo(x - w * .012, h * .34, x - trunkWidth * 2, h * .15);
      ctx.fill();
      for (let frond = 0; frond < 4; frond++) {
        ctx.strokeStyle = `rgba(27, 46, 31, ${.55 + frond * .06})`;
        ctx.lineWidth = Math.max(2, w * .003);
        ctx.beginPath();
        ctx.moveTo(x, h * (.18 + frond * .018));
        ctx.quadraticCurveTo(x + (frond - 1.5) * w * .065, h * .17, x + (frond - 1.5) * w * .11, h * (.1 + frond * .03));
        ctx.stroke();
      }
    }
  }

  function drawRuins(ctx, w, h, time) {
    const cx = w * .57;
    const top = h * .25;
    const scale = getSceneScale(w, h);
    ctx.save();
    ctx.translate(cx, top);
    ctx.scale(scale, scale);

    ctx.fillStyle = "rgba(12, 17, 13, .52)";
    ctx.beginPath();
    ctx.ellipse(0, 397, 375, 38, 0, 0, Math.PI * 2);
    ctx.fill();

    // The temple is built from offset masonry courses, with the doorway cut through the face.
    ctx.fillStyle = "#554f3d";
    ctx.beginPath();
    ctx.moveTo(-225, 77); ctx.lineTo(-209, 66); ctx.lineTo(-102, 69);
    ctx.lineTo(-92, 82); ctx.lineTo(91, 82); ctx.lineTo(107, 67);
    ctx.lineTo(214, 72); ctx.lineTo(225, 85); ctx.lineTo(225, 350);
    ctx.lineTo(-225, 350); ctx.closePath(); ctx.fill();
    drawStoneBlocks(ctx, -224, 75, 448, 275);

    ctx.fillStyle = "#34372d";
    ctx.beginPath();
    ctx.moveTo(-88, 350); ctx.lineTo(-88, 188);
    ctx.quadraticCurveTo(-88, 94, 0, 94);
    ctx.quadraticCurveTo(88, 94, 88, 188);
    ctx.lineTo(88, 350); ctx.closePath(); ctx.fill();
    const interior = ctx.createRadialGradient(0, 206, 3, 0, 234, 133);
    interior.addColorStop(0, "rgba(212, 171, 83, .28)");
    interior.addColorStop(.48, "rgba(46, 45, 31, .75)");
    interior.addColorStop(1, "rgba(9, 15, 12, .98)");
    ctx.fillStyle = interior;
    ctx.beginPath();
    ctx.moveTo(-80, 350); ctx.lineTo(-80, 187);
    ctx.quadraticCurveTo(-80, 105, 0, 105);
    ctx.quadraticCurveTo(80, 105, 80, 187);
    ctx.lineTo(80, 350); ctx.closePath(); ctx.fill();

    // Layered arch stones create a worn, fitted-stone surround rather than a flat arch shape.
    for (let segment = 0; segment < 13; segment++) {
      const angle = Math.PI + segment * Math.PI / 12;
      const outerX = Math.cos(angle) * 112;
      const outerY = 180 + Math.sin(angle) * 112;
      const innerX = Math.cos(angle) * 88;
      const innerY = 180 + Math.sin(angle) * 88;
      const nextAngle = angle + Math.PI / 12;
      ctx.fillStyle = segment % 3 === 0 ? "#a0926e" : segment % 2 ? "#81775b" : "#918565";
      ctx.beginPath();
      ctx.moveTo(outerX, outerY);
      ctx.lineTo(Math.cos(nextAngle) * 112, 180 + Math.sin(nextAngle) * 112);
      ctx.lineTo(Math.cos(nextAngle) * 88, 180 + Math.sin(nextAngle) * 88);
      ctx.lineTo(innerX, innerY);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(49, 45, 34, .58)";
      ctx.lineWidth = 1.5; ctx.stroke();
    }

    drawColumns(ctx, -268, 213, 43, 150, time);
    drawColumns(ctx, 225, 213, 43, 150, time);
    drawTempleRelief(ctx);
    drawStaircase(ctx);
    drawRetainingWalls(ctx);
    drawRuinRubble(ctx);
    drawVines(ctx, -217, 79, time);
    drawVines(ctx, 213, 87, time);

    ctx.fillStyle = "rgba(26, 31, 23, .6)";
    ctx.beginPath();
    ctx.ellipse(0, 387, 282, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#615b46";
    ctx.beginPath();
    ctx.moveTo(-247, 350); ctx.lineTo(-188, 350); ctx.lineTo(-232, 379); ctx.lineTo(-290, 379); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(247, 350); ctx.lineTo(188, 350); ctx.lineTo(232, 379); ctx.lineTo(290, 379); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#897d5c";
    ctx.beginPath();
    ctx.moveTo(-244, 365); ctx.lineTo(244, 365); ctx.lineTo(263, 383); ctx.lineTo(-264, 383); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(220, 199, 147, .35)";
    ctx.lineWidth = 2; ctx.stroke();

    ctx.fillStyle = "#776d53";
    ctx.beginPath();
    ctx.moveTo(-252, 345); ctx.lineTo(-178, 345); ctx.lineTo(-255, 383); ctx.lineTo(-307, 383); ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(252, 345); ctx.lineTo(178, 345); ctx.lineTo(255, 383); ctx.lineTo(307, 383); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  function drawStoneBlocks(ctx, x, y, w, h) {
    const rowHeight = h / 5;
    for (let row = 0; row < 5; row++) {
      const count = row % 2 ? 6 : 5;
      const blockWidth = w / count;
      for (let col = 0; col < count; col++) {
        const bx = x + col * blockWidth - (row % 2 ? blockWidth * .5 : 0);
        const by = y + row * rowHeight;
        const bw = blockWidth + 1;
        const bh = rowHeight + 1;
        const shade = (row * 7 + col * 3) % 5;
        const colors = ["#83795d", "#8d8263", "#786f56", "#96886a", "#70694f"];
        ctx.fillStyle = colors[shade];
        ctx.beginPath();
        ctx.moveTo(bx + 2, by + 2);
        ctx.lineTo(bx + bw - 3, by + 1);
        ctx.lineTo(bx + bw - 1, by + bh - 4);
        ctx.lineTo(bx + 4, by + bh - 2);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(39, 39, 31, .46)";
        ctx.lineWidth = 2; ctx.stroke();
        ctx.strokeStyle = "rgba(227, 211, 165, .22)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(bx + 5, by + 4);
        ctx.lineTo(bx + bw - 8, by + 3);
        ctx.stroke();
        if ((row + col) % 3 === 0) {
          ctx.strokeStyle = "rgba(49, 50, 37, .52)";
          ctx.beginPath();
          ctx.moveTo(bx + bw * .64, by + 3);
          ctx.lineTo(bx + bw * .6, by + bh * .48);
          ctx.lineTo(bx + bw * .68, by + bh * .57);
          ctx.stroke();
        }
        if ((row * 2 + col) % 4 === 0) {
          ctx.fillStyle = "rgba(75, 93, 52, .45)";
          ctx.beginPath();
          ctx.ellipse(bx + bw * .22, by + bh * .77, bw * .12, 2.5, -.12, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
    ctx.fillStyle = "#5b533f";
    ctx.beginPath();
    ctx.moveTo(x - 13, y + 25); ctx.lineTo(x + w + 10, y + 28);
    ctx.lineTo(x + w + 18, y + 40); ctx.lineTo(x - 8, y + 36);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(218, 201, 157, .37)";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 7, y + 27); ctx.lineTo(x + w + 5, y + 29); ctx.stroke();
  }

  function drawTempleRelief(ctx) {
    ctx.fillStyle = "#59533f";
    ctx.beginPath();
    ctx.moveTo(-175, 111); ctx.lineTo(175, 111); ctx.lineTo(169, 147); ctx.lineTo(-169, 147); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(220, 204, 158, .45)";
    ctx.lineWidth = 2;
    ctx.strokeRect(-169, 115, 338, 27);
    for (let i = 0; i < 9; i++) {
      const cx = -144 + i * 36;
      ctx.strokeStyle = i === 4 ? "rgba(219, 194, 131, .82)" : "rgba(39, 43, 32, .63)";
      ctx.lineWidth = i === 4 ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(cx, 137);
      ctx.lineTo(cx + 10, 128);
      ctx.lineTo(cx, 119);
      ctx.lineTo(cx - 10, 128);
      ctx.closePath(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx, 120); ctx.lineTo(cx, 136);
      ctx.moveTo(cx - 7, 128); ctx.lineTo(cx + 7, 128);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(45, 43, 33, .55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-200, 176); ctx.lineTo(-183, 197); ctx.lineTo(-198, 216);
    ctx.moveTo(194, 169); ctx.lineTo(181, 190); ctx.lineTo(195, 205);
    ctx.stroke();
  }

  function drawColumns(ctx, x, y, columnWidth, columnHeight, time) {
    for (let i = 0; i < 4; i++) {
      const px = x + i * 15;
      ctx.fillStyle = i % 2 ? "#716951" : "#82775a";
      ctx.beginPath();
      ctx.moveTo(px + 4, y + 3); ctx.lineTo(px + columnWidth - 4, y);
      ctx.lineTo(px + columnWidth - 1, y + columnHeight - 7);
      ctx.lineTo(px + 2, y + columnHeight); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(43, 43, 34, .62)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(px + columnWidth * .68, y + 8);
      ctx.lineTo(px + columnWidth * .55, y + 41);
      ctx.lineTo(px + columnWidth * .63, y + 55);
      ctx.stroke();
      ctx.strokeStyle = "rgba(219, 202, 158, .27)";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(px + 8, y + 10); ctx.lineTo(px + 8, y + columnHeight - 18); ctx.stroke();
      ctx.fillStyle = "#a08e68";
      ctx.beginPath();
      ctx.moveTo(px - 7, y); ctx.lineTo(px + columnWidth + 4, y - 3);
      ctx.lineTo(px + columnWidth + 8, y + 9); ctx.lineTo(px - 4, y + 11); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#514c3b";
      ctx.beginPath();
      ctx.moveTo(px - 9, y + columnHeight - 5); ctx.lineTo(px + columnWidth + 6, y + columnHeight - 8);
      ctx.lineTo(px + columnWidth + 11, y + columnHeight + 6); ctx.lineTo(px - 5, y + columnHeight + 9); ctx.closePath(); ctx.fill();
      for (let band = 0; band < 4; band++) {
        ctx.strokeStyle = "rgba(48, 47, 36, .48)";
        ctx.lineWidth = 1.5;
        const by = y + 30 + band * 28;
        ctx.beginPath();
        ctx.moveTo(px + 4, by); ctx.lineTo(px + columnWidth - 4, by - 1);
        ctx.lineTo(px + columnWidth - 3, by + 17); ctx.lineTo(px + 4, by + 18);
        ctx.closePath(); ctx.stroke();
      }
    }
    const pulse = .07 + (Math.sin(time / 650) + 1) * .035;
    ctx.fillStyle = `rgba(246, 190, 90, ${pulse})`;
    ctx.beginPath();
    ctx.ellipse(x + 89, y + 73, 42, 84, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawStaircase(ctx) {
    const steps = 7;
    for (let i = 0; i < steps; i++) {
      const progress = (i + 1) / steps;
      const y = 345 + i * 7;
      const halfWidth = 88 + progress * 62;
      const frontY = y + 10;
      ctx.fillStyle = i % 2 ? "#655e49" : "#756b51";
      ctx.beginPath();
      ctx.moveTo(-halfWidth, y); ctx.lineTo(halfWidth, y);
      ctx.lineTo(halfWidth + 5, frontY); ctx.lineTo(-halfWidth - 5, frontY);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(217, 201, 159, .4)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-halfWidth + 2, y + 1); ctx.lineTo(halfWidth - 2, y + 1); ctx.stroke();
      ctx.strokeStyle = "rgba(41, 42, 33, .68)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-halfWidth - 2, frontY); ctx.lineTo(halfWidth + 2, frontY); ctx.stroke();
      if (i % 2 === 0) {
        ctx.strokeStyle = "rgba(45, 46, 35, .58)";
        ctx.beginPath(); ctx.moveTo(halfWidth * .58, y + 2); ctx.lineTo(halfWidth * .55, frontY - 1); ctx.stroke();
      }
    }
  }

  function drawRetainingWalls(ctx) {
    [-1, 1].forEach((side) => {
      const points = side < 0
        ? [[-180, 359], [-296, 378], [-380, 400], [-380, 423], [-239, 407], [-180, 386]]
        : [[180, 359], [296, 378], [380, 400], [380, 423], [239, 407], [180, 386]];
      ctx.fillStyle = "#514d3c";
      ctx.beginPath();
      points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(202, 187, 145, .32)";
      ctx.lineWidth = 2; ctx.stroke();
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 4; i++) {
          const x = side * (200 + i * 40 + row * 18);
          const y = 365 + i * 5 + row * 14;
          ctx.fillStyle = (i + row) % 2 ? "#746d54" : "#82785b";
          ctx.beginPath();
          ctx.moveTo(x, y); ctx.lineTo(x + side * 38, y + 6);
          ctx.lineTo(x + side * 37, y + 17); ctx.lineTo(x, y + 11); ctx.closePath(); ctx.fill();
          ctx.strokeStyle = "rgba(42, 42, 32, .58)";
          ctx.lineWidth = 1.5; ctx.stroke();
          ctx.strokeStyle = "rgba(216, 202, 158, .25)";
          ctx.beginPath(); ctx.moveTo(x + side * 4, y + 2); ctx.lineTo(x + side * 29, y + 6); ctx.stroke();
        }
      }
    });
  }

  function drawRuinRubble(ctx) {
    const stones = [
      [-290, 374, 28, 12], [293, 378, 31, 14], [-326, 395, 35, 18],
      [334, 396, 26, 12], [-276, 411, 19, 9], [302, 414, 37, 15],
      [-222, 366, 16, 8], [239, 367, 20, 9]
    ];
    stones.forEach(([x, y, rx, ry], index) => {
      ctx.fillStyle = index % 2 ? "#726a50" : "#8a7c5c";
      ctx.beginPath();
      ctx.moveTo(x - rx, y);
      ctx.lineTo(x - rx * .55, y - ry);
      ctx.lineTo(x + rx * .6, y - ry * .8);
      ctx.lineTo(x + rx, y + ry * .25);
      ctx.lineTo(x + rx * .25, y + ry);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "rgba(38, 40, 31, .66)";
      ctx.lineWidth = 2; ctx.stroke();
    });
  }

  function drawVines(ctx, x, y, time) {
    ctx.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const startX = x + i * 22;
      const length = 65 + (i % 4) * 32;
      ctx.strokeStyle = i % 2 ? "#334b2d" : "#405332";
      ctx.lineWidth = 2 + (i % 2);
      ctx.beginPath();
      ctx.moveTo(startX, y);
      ctx.bezierCurveTo(startX - 18, y + length * .35, startX + 14, y + length * .68, startX + Math.sin(time / 1000 + i) * 5, y + length);
      ctx.stroke();
      for (let leaf = 0; leaf < 3; leaf++) {
        const ly = y + 18 + leaf * 25 + (i % 3) * 4;
        ctx.fillStyle = leaf % 2 ? "#51623a" : "#627044";
        ctx.beginPath();
        ctx.ellipse(startX + (leaf % 2 ? 9 : -8), ly, 7, 3.2, leaf % 2 ? .6 : -.6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawGround(ctx, w, h) {
    const horizon = h * .68;
    const ground = ctx.createLinearGradient(0, horizon, 0, h);
    ground.addColorStop(0, "#4b5033");
    ground.addColorStop(.35, "#323c28");
    ground.addColorStop(1, "#17221a");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, w, h - horizon);

    ctx.fillStyle = "rgba(75, 91, 56, .26)";
    ctx.beginPath();
    ctx.moveTo(w * .47, h * .62);
    ctx.lineTo(w * .63, h * .62);
    ctx.lineTo(w * .91, h);
    ctx.lineTo(w * .12, h);
    ctx.closePath();
    ctx.fill();

    drawPathStones(ctx, w, h);
    if (currentLevelId === 1) {
      drawGuidingRoute(ctx, w, h);
      drawExplorationAreas(ctx, w, h);
      drawRouteBarriers(ctx, w, h);
    }
    drawGroundDetails(ctx, w, h, horizon);
    drawGrass(ctx, w, h, horizon);
  }

  function drawPathStones(ctx, w, h) {
    const rows = 10;
    for (let row = 0; row < rows; row++) {
      const depth = row / (rows - 1);
      const y = h * (.635 + depth * .49);
      const halfWidth = w * (.065 + depth * .31);
      const count = 3 + Math.floor(depth * 3);
      const stoneHeight = h * (.012 + depth * .032);
      const centerOffset = (row % 2 ? 1 : -1) * halfWidth * .08;
      for (let col = 0; col < count; col++) {
        const segment = (col - (count - 1) / 2) / count;
        const x = w * .55 + centerOffset + segment * halfWidth * 1.85;
        const tileWidth = halfWidth * (1.7 / count) * (.88 + ((row * 3 + col) % 4) * .045);
        const tilt = ((col + row) % 3 - 1) * tileWidth * .035;
        const topY = y + (col % 2) * stoneHeight * .11;
        const shade = (row * 5 + col * 7) % 5;
        const stoneColors = ["#626049", "#6f694f", "#5d5c46", "#777054", "#565744"];
        ctx.fillStyle = "rgba(15, 21, 15, .6)";
        ctx.beginPath();
        ctx.moveTo(x - tileWidth / 2, topY + 2);
        ctx.lineTo(x + tileWidth / 2, topY + 2);
        ctx.lineTo(x + tileWidth / 2 + tilt, topY + stoneHeight + 3);
        ctx.lineTo(x - tileWidth / 2 + tilt, topY + stoneHeight + 3);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = stoneColors[shade];
        ctx.beginPath();
        ctx.moveTo(x - tileWidth / 2 + 2, topY);
        ctx.lineTo(x + tileWidth / 2 - 2, topY - 1);
        ctx.lineTo(x + tileWidth / 2 + tilt - 2, topY + stoneHeight - 2);
        ctx.lineTo(x - tileWidth / 2 + tilt + 2, topY + stoneHeight - 1);
        ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(33, 38, 29, .72)";
        ctx.lineWidth = Math.max(1, depth * 2.5);
        ctx.stroke();
        ctx.strokeStyle = `rgba(204, 191, 146, ${.13 + depth * .13})`;
        ctx.lineWidth = Math.max(1, depth * 1.5);
        ctx.beginPath();
        ctx.moveTo(x - tileWidth * .34, topY + stoneHeight * .18);
        ctx.lineTo(x + tileWidth * .29, topY + stoneHeight * .14);
        ctx.stroke();
        if ((row + col) % 4 === 0) {
          ctx.strokeStyle = "rgba(35, 40, 30, .65)";
          ctx.beginPath();
          ctx.moveTo(x + tileWidth * .2, topY + stoneHeight * .14);
          ctx.lineTo(x + tileWidth * .13, topY + stoneHeight * .56);
          ctx.lineTo(x + tileWidth * .24, topY + stoneHeight * .68);
          ctx.stroke();
        }
        if ((row * 3 + col) % 5 === 0) {
          ctx.fillStyle = "rgba(91, 108, 61, .65)";
          ctx.beginPath();
          ctx.ellipse(x - tileWidth * .23, topY + stoneHeight * .78, tileWidth * .15, Math.max(1, stoneHeight * .09), -.08, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function drawGuidingRoute(ctx, w, h) {
    const scale = getSceneScale(w, h);
    const floodedEdges = [
      { x: w * .23, y: h * .88, rx: 39 * scale, ry: 9 * scale },
      { x: w * .74, y: h * .9, rx: 45 * scale, ry: 10 * scale },
      { x: w * .9, y: h * .81, rx: 33 * scale, ry: 8 * scale }
    ];

    floodedEdges.forEach(({ x, y, rx, ry }) => {
      ctx.fillStyle = "rgba(17, 39, 36, .44)";
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, -.04, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(144, 164, 129, .24)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.beginPath();
      ctx.ellipse(x - rx * .12, y - ry * .12, rx * .56, ry * .32, -.04, Math.PI * 1.08, Math.PI * 1.86);
      ctx.stroke();
    });

    for (let marker = 0; marker < 7; marker++) {
      const progress = marker / 6;
      const x = w * (.55 + progress * .02);
      const y = h * (.89 - progress * .25);
      const size = (3.4 + (1 - progress) * 1.2) * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = "rgba(222, 196, 128, .48)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.strokeRect(-size, -size, size * 2, size * 2);
      if (marker % 3 === 0) {
        ctx.fillStyle = "rgba(222, 196, 128, .44)";
        ctx.fillRect(-size * .35, -size * .35, size * .7, size * .7);
      }
      ctx.restore();
    }

    ctx.save();
    ctx.strokeStyle = "rgba(132, 160, 96, .4)";
    ctx.lineWidth = 2 * scale;
    for (let root = 0; root < 3; root++) {
      const y = h * (.895 + root * .006);
      ctx.beginPath();
      ctx.moveTo(w * .82, y);
      ctx.quadraticCurveTo(w * .75, y - 10 * scale, w * .67, y - 4 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRouteBarriers(ctx, w, h) {
    const scale = getSceneScale(w, h);
    const westX = w * .18;
    const westY = h * .755;
    const pathStartX = w * .28;
    const pathStartY = h * .81;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pathStartX, pathStartY);
    ctx.quadraticCurveTo(w * .22, h * .78, westX, westY);
    ctx.strokeStyle = "rgba(12, 18, 14, .42)";
    ctx.lineWidth = 24 * scale;
    ctx.lineCap = "round";
    ctx.stroke();
    ctx.strokeStyle = "rgba(110, 125, 78, .24)";
    ctx.lineWidth = 14 * scale;
    ctx.stroke();
    for (let tile = 1; tile <= 3; tile++) {
      const progress = tile / 4;
      const x = pathStartX + (westX - pathStartX) * progress;
      const y = pathStartY + (westY - pathStartY) * progress;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-.38);
      ctx.fillStyle = tile % 2 ? "#696449" : "#555840";
      ctx.fillRect(-12 * scale, -5 * scale, 24 * scale, 10 * scale);
      ctx.strokeStyle = "rgba(34, 39, 29, .72)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.strokeRect(-12 * scale, -5 * scale, 24 * scale, 10 * scale);
      ctx.restore();
    }
    ctx.restore();

    drawRubbleBlockade(ctx, westX, westY, scale);
    drawRootBlockade(ctx, w * .81, h * .85, scale);
  }

  function drawRubbleBlockade(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(8, 14, 10, .45)";
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 63 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const stones = [
      [-48, -5, 28, 21, "#56533f"],
      [-20, -13, 35, 29, "#72694e"],
      [15, -8, 33, 24, "#5e5a43"],
      [42, -3, 25, 18, "#4c503b"]
    ];
    stones.forEach(([stoneX, stoneY, stoneWidth, stoneHeight, color], index) => {
      const xOffset = stoneX * scale;
      const yOffset = stoneY * scale;
      const halfWidth = stoneWidth * scale / 2;
      const height = stoneHeight * scale;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(xOffset - halfWidth, yOffset + height * .35);
      ctx.lineTo(xOffset - halfWidth * .6, yOffset - height * .4);
      ctx.lineTo(xOffset + halfWidth * .2, yOffset - height / 2);
      ctx.lineTo(xOffset + halfWidth, yOffset + height * .2);
      ctx.lineTo(xOffset + halfWidth * .7, yOffset + height / 2);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(34, 38, 29, .78)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.stroke();
      if (index % 2 === 0) {
        ctx.strokeStyle = "rgba(190, 177, 132, .28)";
        ctx.beginPath();
        ctx.moveTo(xOffset - halfWidth * .35, yOffset);
        ctx.lineTo(xOffset + halfWidth * .28, yOffset - height * .12);
        ctx.stroke();
      }
    });

    ctx.strokeStyle = "#38452e";
    ctx.lineWidth = 4 * scale;
    ctx.lineCap = "round";
    for (let root = 0; root < 3; root++) {
      const startX = (-53 + root * 16) * scale;
      ctx.beginPath();
      ctx.moveTo(startX, 9 * scale);
      ctx.quadraticCurveTo(startX + 15 * scale, -8 * scale, startX + 39 * scale, 5 * scale);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawRootBlockade(ctx, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(13, 34, 31, .56)";
    ctx.beginPath();
    ctx.ellipse(0, 10 * scale, 91 * scale, 18 * scale, -.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(150, 169, 132, .25)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.ellipse(-4 * scale, 7 * scale, 54 * scale, 6 * scale, -.03, Math.PI * 1.1, Math.PI * 1.85);
    ctx.stroke();

    const rocks = [
      [-66, -4, 33, 17], [-36, -10, 39, 24], [0, -6, 43, 21],
      [39, -11, 38, 25], [70, -3, 30, 18]
    ];
    rocks.forEach(([rockX, rockY, rockWidth, rockHeight], index) => {
      const centerX = rockX * scale;
      const centerY = rockY * scale;
      const halfWidth = rockWidth * scale / 2;
      const height = rockHeight * scale;
      ctx.fillStyle = index % 2 ? "#565b42" : "#4b503b";
      ctx.beginPath();
      ctx.moveTo(centerX - halfWidth, centerY + height * .3);
      ctx.lineTo(centerX - halfWidth * .55, centerY - height * .5);
      ctx.lineTo(centerX + halfWidth * .35, centerY - height * .4);
      ctx.lineTo(centerX + halfWidth, centerY + height * .35);
      ctx.lineTo(centerX + halfWidth * .45, centerY + height * .5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(31, 40, 29, .8)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.stroke();
    });

    ctx.strokeStyle = "#34442e";
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = "round";
    const roots = [
      [-87, -17, -34, 11, 14, -12, 87, 2],
      [-82, 5, -38, -20, 32, 18, 82, -8],
      [-60, -23, -25, -5, 22, -27, 62, 10],
      [-27, 15, -13, -12, 18, 10, 49, -19]
    ];
    roots.forEach(([startX, startY, control1X, control1Y, control2X, control2Y, endX, endY]) => {
      ctx.beginPath();
      ctx.moveTo(startX * scale, startY * scale);
      ctx.bezierCurveTo(
        control1X * scale, control1Y * scale,
        control2X * scale, control2Y * scale,
        endX * scale, endY * scale
      );
      ctx.stroke();
    });
    ctx.strokeStyle = "rgba(117, 143, 83, .7)";
    ctx.lineWidth = 2 * scale;
    ctx.beginPath();
    ctx.moveTo(-72 * scale, -8 * scale);
    ctx.lineTo(-42 * scale, -17 * scale);
    ctx.moveTo(24 * scale, 8 * scale);
    ctx.lineTo(59 * scale, -1 * scale);
    ctx.stroke();
    ctx.restore();
  }

  function drawExplorationAreas(ctx, w, h) {
    const scale = getSceneScale(w, h);
    const sites = [
      { side: -1, x: w * .28, y: h * .81 },
      { side: 1, x: w * .81, y: h * .81 }
    ];

    sites.forEach(({ side, x, y }, siteIndex) => {
      const startX = w * .55;
      const startY = h * .9;
      const control1X = startX + (x - startX) * .32;
      const control1Y = h * .84;
      const control2X = x + (startX - x) * .2;
      const control2Y = h * .79;

      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.bezierCurveTo(control1X, control1Y, control2X, control2Y, x, y);
      ctx.strokeStyle = "rgba(13, 19, 14, .42)";
      ctx.lineWidth = 27 * scale;
      ctx.stroke();
      ctx.strokeStyle = side < 0 ? "rgba(100, 127, 75, .28)" : "rgba(128, 113, 72, .2)";
      ctx.lineWidth = 17 * scale;
      ctx.stroke();

      for (let tile = 0; tile < 6; tile++) {
        const t = (tile + 1) / 7;
        const u = 1 - t;
        const tileX = u ** 3 * startX
          + 3 * u ** 2 * t * control1X
          + 3 * u * t ** 2 * control2X
          + t ** 3 * x;
        const tileY = u ** 3 * startY
          + 3 * u ** 2 * t * control1Y
          + 3 * u * t ** 2 * control2Y
          + t ** 3 * y;
        const tangentX = 3 * u ** 2 * (control1X - startX)
          + 6 * u * t * (control2X - control1X)
          + 3 * t ** 2 * (x - control2X);
        const tangentY = 3 * u ** 2 * (control1Y - startY)
          + 6 * u * t * (control2Y - control1Y)
          + 3 * t ** 2 * (y - control2Y);
        const length = (29 - t * 7) * scale;
        const depth = (14 - t * 3) * scale;
        const offset = Math.sin((tile + 1) * 2.1 + siteIndex) * 2.5 * scale;

        ctx.save();
        ctx.translate(tileX + offset, tileY);
        ctx.rotate(Math.atan2(tangentY, tangentX));
        ctx.fillStyle = "rgba(11, 17, 13, .52)";
        ctx.fillRect(-length / 2, -depth / 2 + 2 * scale, length, depth);
        ctx.fillStyle = ["#625d45", "#70684d", "#595a43"][(tile + siteIndex) % 3];
        ctx.fillRect(-length / 2, -depth / 2, length, depth);
        ctx.strokeStyle = "rgba(34, 39, 29, .72)";
        ctx.lineWidth = Math.max(1, scale);
        ctx.strokeRect(-length / 2, -depth / 2, length, depth);
        ctx.strokeStyle = side < 0 ? "rgba(160, 181, 112, .42)" : "rgba(206, 192, 145, .24)";
        ctx.beginPath();
        ctx.moveTo(-length * .3, -depth * .22);
        ctx.lineTo(length * .28, -depth * .22);
        ctx.stroke();
        ctx.restore();
      }

      drawAncientPlatform(ctx, x, y, scale, side);
      ctx.save();
      ctx.translate(x - side * 48 * scale, y + 5 * scale);
      ctx.scale(-side, 1);
      drawLeafCluster(ctx, 0, 0, .56 * scale);
      ctx.restore();
      ctx.restore();
    });
  }

  function drawAncientPlatform(ctx, x, y, scale, side) {
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(9, 15, 11, .38)";
    ctx.beginPath();
    ctx.ellipse(0, 11 * scale, 57 * scale, 14 * scale, 0, 0, Math.PI * 2);
    ctx.fill();

    const drawLayer = (layerWidth, layerDepth, topY, thickness, topColor, frontColor) => {
      const frontY = topY + layerDepth / 2;
      ctx.fillStyle = frontColor;
      ctx.beginPath();
      ctx.moveTo(-layerWidth / 2, frontY);
      ctx.lineTo(layerWidth / 2, frontY);
      ctx.lineTo(layerWidth / 2 + 3 * scale, frontY + thickness);
      ctx.lineTo(-layerWidth / 2 - 3 * scale, frontY + thickness);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = topColor;
      ctx.beginPath();
      ctx.moveTo(-layerWidth / 2, topY - layerDepth / 2);
      ctx.lineTo(layerWidth / 2, topY - layerDepth / 2);
      ctx.lineTo(layerWidth / 2 + 3 * scale, frontY);
      ctx.lineTo(-layerWidth / 2 - 3 * scale, frontY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(32, 38, 29, .78)";
      ctx.lineWidth = Math.max(1, scale);
      ctx.stroke();
    };

    const markerX = -side * 22 * scale;
    ctx.fillStyle = "#414536";
    ctx.beginPath();
    ctx.moveTo(markerX - 7 * scale, -8 * scale);
    ctx.lineTo(markerX - 7 * scale, -31 * scale);
    ctx.lineTo(markerX - 2 * scale, -35 * scale);
    ctx.lineTo(markerX + 5 * scale, -32 * scale);
    ctx.lineTo(markerX + 7 * scale, -8 * scale);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(185, 171, 126, .42)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.stroke();
    ctx.strokeStyle = side < 0 ? "rgba(160, 181, 112, .58)" : "rgba(216, 193, 133, .42)";
    ctx.beginPath();
    ctx.moveTo(markerX, -27 * scale);
    ctx.lineTo(markerX + 3 * scale, -20 * scale);
    ctx.lineTo(markerX, -14 * scale);
    ctx.lineTo(markerX - 3 * scale, -20 * scale);
    ctx.closePath();
    ctx.stroke();

    drawLayer(104 * scale, 29 * scale, 0, 8 * scale, "#565640", "#383d2e");
    drawLayer(88 * scale, 23 * scale, -8 * scale, 5 * scale, "#777057", "#494a37");
    ctx.strokeStyle = "rgba(218, 198, 147, .34)";
    ctx.lineWidth = Math.max(1, scale);
    ctx.beginPath();
    ctx.moveTo(-20 * scale, -12 * scale);
    ctx.lineTo(20 * scale, -12 * scale);
    ctx.moveTo(0, -17 * scale);
    ctx.lineTo(0, -7 * scale);
    ctx.stroke();
    ctx.fillStyle = "rgba(104, 119, 68, .68)";
    ctx.beginPath();
    ctx.ellipse(-39 * scale, 2 * scale, 8 * scale, 3 * scale, -.2, 0, Math.PI * 2);
    ctx.ellipse(38 * scale, 5 * scale, 7 * scale, 2.5 * scale, .18, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGroundDetails(ctx, w, h, horizon) {
    for (let i = 0; i < 18; i++) {
      const side = i % 2 ? 1 : -1;
      const depth = .17 + (i % 9) * .085;
      const x = w * (.55 + side * (.14 + depth * .3));
      const y = horizon + depth * (h - horizon);
      const scale = .35 + depth;
      ctx.fillStyle = i % 3 ? "rgba(128, 113, 73, .52)" : "rgba(78, 91, 57, .68)";
      ctx.beginPath();
      ctx.ellipse(x, y, 7 * scale, 2.5 * scale, -.16, 0, Math.PI * 2);
      ctx.fill();
      if (i % 4 === 0) {
        ctx.strokeStyle = "rgba(176, 152, 99, .32)";
        ctx.lineWidth = Math.max(1, scale);
        ctx.beginPath(); ctx.moveTo(x - 4 * scale, y - 2 * scale); ctx.lineTo(x + 6 * scale, y - 4 * scale); ctx.stroke();
      }
    }
  }

  function drawGrass(ctx, w, h, horizon) {
    for (let i = 0; i < 95; i++) {
      const x = ((i * 97) % 997) / 997 * w;
      const y = horizon + ((i * 53) % 251) / 251 * (h - horizon);
      const length = 5 + ((i * 13) % 22);
      ctx.strokeStyle = i % 3 ? "rgba(89, 107, 59, .55)" : "rgba(138, 128, 69, .44)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x - 4, y - length * .5, x + ((i % 5) - 2) * 3, y - length);
      ctx.stroke();
    }
  }

  function drawForeground(ctx, w, h) {
    ctx.fillStyle = "#17271d";
    ctx.beginPath();
    ctx.moveTo(0, h * .72);
    ctx.bezierCurveTo(w * .08, h * .64, w * .1, h * .7, w * .18, h * .67);
    ctx.lineTo(w * .26, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(w, h * .68);
    ctx.bezierCurveTo(w * .89, h * .64, w * .92, h * .75, w * .83, h * .71);
    ctx.lineTo(w * .77, h);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
    drawLeafCluster(ctx, w * .03, h * .78, 1.3);
    drawLeafCluster(ctx, w * .94, h * .76, 1.55);
  }

  function drawLeafCluster(ctx, x, y, scale) {
    for (let i = 0; i < 12; i++) {
      const angle = -Math.PI * .9 + i * .18;
      const length = (50 + (i % 4) * 14) * scale;
      ctx.strokeStyle = i % 2 ? "#324a2d" : "#445a34";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + Math.cos(angle) * length * .45, y + Math.sin(angle) * length * .4, x + Math.cos(angle) * length, y + Math.sin(angle) * length);
      ctx.stroke();
      ctx.fillStyle = i % 2 ? "#405535" : "#53653b";
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(angle) * length, y + Math.sin(angle) * length, 11 * scale, 4 * scale, angle, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function getArtifactPosition(artifact) {
    const support = platforms.find((platform) => platform.id === artifact.platformId);
    const offsetX = support && support.motion ? support.currentX - support.baseX : 0;
    return { x: artifact.x + offsetX, y: artifact.y };
  }

  function getPlatformFootprint(platform) {
    const left = platform.currentX === undefined ? platform.x : platform.currentX;
    return {
      left,
      right: left + platform.width,
      top: platform.y,
      bottom: platform.y + 7 + platform.thickness
    };
  }

  function playerIsOverPlatform(platform) {
    const footprint = getPlatformFootprint(platform);
    const margin = Math.max(4, playerRadius * .42);
    return player.x >= footprint.left + margin && player.x <= footprint.right - margin
      && player.y >= footprint.top + margin && player.y <= footprint.bottom - margin;
  }

  function drawElevatedPlatforms(ctx, time) {
    const scale = getSceneScale(width, height);
    platforms.forEach((platform) => {
      const x = platform.x * width;
      const groundY = platform.y * height;
      const rise = platform.elevation * scale;
      const w = platform.width * scale;
      const d = platform.depth * scale;
      const pulse = .5 + Math.sin(time / 740 + platform.elevation) * .1;
      ctx.save();
      ctx.translate(x, groundY);
      ctx.fillStyle = "rgba(5, 10, 7, .52)";
      ctx.beginPath();
      ctx.ellipse(0, d * .28, w * .68, d * .44, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#373d2e";
      ctx.beginPath();
      ctx.moveTo(-w / 2, -rise - d * .03);
      ctx.lineTo(0, -rise + d * .42);
      ctx.lineTo(0, d * .24);
      ctx.lineTo(-w / 2, d * .02);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#292f26";
      ctx.beginPath();
      ctx.moveTo(w / 2, -rise - d * .03);
      ctx.lineTo(0, -rise + d * .42);
      ctx.lineTo(0, d * .24);
      ctx.lineTo(w / 2, d * .02);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = "#77745b";
      ctx.strokeStyle = "rgba(207, 190, 143, .66)";
      ctx.lineWidth = Math.max(.8, 1 * scale);
      ctx.beginPath();
      ctx.moveTo(-w / 2, -rise);
      ctx.lineTo(0, -rise - d / 2);
      ctx.lineTo(w / 2, -rise);
      ctx.lineTo(0, -rise + d / 2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "rgba(190, 173, 125, .22)";
      ctx.beginPath();
      ctx.moveTo(-w * .34, -rise - d * .01);
      ctx.lineTo(0, -rise - d * .36);
      ctx.lineTo(w * .31, -rise - d * .01);
      ctx.lineTo(0, -rise + d * .27);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = `rgba(218, 187, 111, ${pulse * .42})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-w * .31, -rise);
      ctx.lineTo(0, -rise - d * .31);
      ctx.lineTo(w * .3, -rise);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawHazards(ctx, time) {
    const scale = getSceneScale(width, height);
    hazards.forEach((hazard) => {
      const x = hazard.x * width;
      const y = hazard.y * height;
      const radius = hazard.radius * scale;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(10, 16, 10, .48)";
      ctx.beginPath();
      ctx.ellipse(0, radius * .2, radius * 1.3, radius * .58, 0, 0, Math.PI * 2);
      ctx.fill();
      for (let thorn = 0; thorn < 7; thorn++) {
        const angle = thorn / 6 * Math.PI - Math.PI / 2;
        const length = radius * (.6 + (thorn % 3) * .12);
        const tipX = Math.cos(angle) * length;
        const tipY = Math.sin(angle) * length * .56;
        ctx.strokeStyle = thorn % 2 ? "#52613a" : "#374a31";
        ctx.lineWidth = 2.3 * scale;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(angle) * radius * .25, -Math.sin(angle) * radius * .12);
        ctx.quadraticCurveTo(tipX * .5, tipY * .48, tipX, tipY);
        ctx.stroke();
        ctx.fillStyle = "#687347";
        ctx.beginPath();
        ctx.ellipse(tipX, tipY, 4 * scale, 2 * scale, angle, 0, Math.PI * 2);
        ctx.fill();
      }
      const glint = .24 + (Math.sin(time / 680 + hazard.phase) + 1) * .08;
      ctx.fillStyle = `rgba(185, 157, 83, ${glint})`;
      ctx.beginPath();
      ctx.arc(Math.sin(time / 890 + hazard.phase) * radius * .48, -radius * .14, 1.4 * scale, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawAncientGate(ctx) {
    const progress = gate.openProgress;
    const endingCharge = endingCinematic
      ? Math.min(1, endingCinematic.elapsed / 1900)
      : currentLevelId === levels.length && gate.opened && nearbyGate
        ? .13 + (Math.sin(performance.now() / 360) + 1) * .045
        : 0;
    ctx.save();
    ctx.translate(gate.x, gate.y);
    if (endingCharge > 0) {
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      const aura = ctx.createRadialGradient(0, 94, 8, 0, 94, 190);
      aura.addColorStop(0, `rgba(255, 227, 151, ${.65 * endingCharge})`);
      aura.addColorStop(.4, `rgba(208, 170, 94, ${.3 * endingCharge})`);
      aura.addColorStop(1, "rgba(208, 170, 94, 0)");
      ctx.fillStyle = aura;
      ctx.fillRect(-190, -90, 380, 310);
      for (let index = 0; index < 18; index++) {
        const angle = timeSafeNow() / 700 + index * Math.PI * 2 / 18;
        const radius = 82 + Math.sin(angle * 2) * 9;
        const particleX = Math.cos(angle) * radius;
        const particleY = 88 + Math.sin(angle) * radius;
        ctx.fillStyle = `rgba(255, 235, 183, ${(.35 + .55 * ((Math.sin(angle * 3) + 1) / 2)) * endingCharge})`;
        ctx.beginPath();
        ctx.arc(particleX, particleY, 1.2 + endingCharge * 1.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    ctx.beginPath();
    ctx.moveTo(-74, 180);
    ctx.lineTo(-74, 67);
    ctx.quadraticCurveTo(-74, 0, 0, 0);
    ctx.quadraticCurveTo(74, 0, 74, 67);
    ctx.lineTo(74, 180);
    ctx.closePath();
    ctx.save();
    ctx.clip();
    if (progress > 0) {
      const light = ctx.createRadialGradient(0, 145, 12, 0, 145, 150);
      light.addColorStop(0, `rgba(241, 208, 127, ${.55 * progress})`);
      light.addColorStop(.48, `rgba(186, 153, 82, ${.2 * progress})`);
      light.addColorStop(1, "rgba(186, 153, 82, 0)");
      ctx.fillStyle = light;
      ctx.fillRect(-150, 0, 300, 190);
    }
    const doorTravel = 76 * progress;
    const panel = (left) => {
      const x = left ? -74 - doorTravel : doorTravel;
      const panelWidth = 74;
      const gradient = ctx.createLinearGradient(x, 0, x + panelWidth, 0);
      gradient.addColorStop(0, "#34392d");
      gradient.addColorStop(.5, "#555342");
      gradient.addColorStop(1, "#292f27");
      ctx.fillStyle = gradient;
      ctx.strokeStyle = "rgba(191, 176, 132, .62)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x + panelWidth, 42);
      ctx.lineTo(x + panelWidth, 180);
      ctx.lineTo(x, 180);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(190, 172, 124, .3)";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + 10, 53, panelWidth - 20, 115);
      ctx.beginPath();
      ctx.moveTo(x + 18, 90);
      ctx.lineTo(x + panelWidth - 18, 90);
      ctx.moveTo(x + 18, 130);
      ctx.lineTo(x + panelWidth - 18, 130);
      ctx.stroke();
      ctx.fillStyle = "#c5a96c";
      ctx.beginPath();
      ctx.arc(left ? x + panelWidth - 13 : x + 13, 111, 2.4, 0, Math.PI * 2);
      ctx.fill();
    };
    panel(true);
    panel(false);
    ctx.restore();

    ctx.strokeStyle = endingCharge > 0
      ? `rgba(255, 230, 163, ${.7 + endingCharge * .3})`
      : gate.solved ? "rgba(228, 199, 123, .92)" : "rgba(198, 185, 143, .68)";
    ctx.lineWidth = 6 + endingCharge * 3;
    ctx.beginPath();
    ctx.moveTo(-78, 180);
    ctx.lineTo(-78, 68);
    ctx.quadraticCurveTo(-78, -4, 0, -4);
    ctx.quadraticCurveTo(78, -4, 78, 68);
    ctx.lineTo(78, 180);
    ctx.stroke();
    if (!gate.solved) {
      ctx.fillStyle = "rgba(203, 184, 128, .82)";
      ctx.strokeStyle = "rgba(48, 47, 34, .9)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 106, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#3e422e";
      ctx.font = "16px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("✧", 0, 106);
    }
    ctx.restore();
  }

  function drawAdventureBackdrop(ctx, time) {
    const sky = ctx.createLinearGradient(0, 0, 0, BASE_HEIGHT);
    sky.addColorStop(0, "#10231b");
    sky.addColorStop(.48, "#263c2d");
    sky.addColorStop(.72, "#35412d");
    sky.addColorStop(1, "#101a15");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, activeLevel.worldWidth, BASE_HEIGHT);

    for (let x = 850, index = 0; x < activeLevel.worldWidth; x += 460, index++) {
      const crownY = 250 + (index % 3) * 55;
      ctx.fillStyle = index % 2 ? "rgba(12, 31, 22, .62)" : "rgba(18, 38, 26, .72)";
      ctx.beginPath();
      ctx.moveTo(x - 260, BASE_HEIGHT);
      ctx.lineTo(x - 220, crownY + 45);
      ctx.lineTo(x - 180, crownY + 80);
      ctx.lineTo(x - 126, crownY - 5);
      ctx.lineTo(x - 74, crownY + 40);
      ctx.lineTo(x - 24, crownY - 70);
      ctx.lineTo(x + 40, crownY + 45);
      ctx.lineTo(x + 93, crownY - 15);
      ctx.lineTo(x + 154, crownY + 52);
      ctx.lineTo(x + 215, crownY + 15);
      ctx.lineTo(x + 280, BASE_HEIGHT);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(96, 123, 75, .36)";
      ctx.lineWidth = 5;
      for (let vine = 0; vine < 3; vine++) {
        const vineX = x - 145 + vine * 138;
        const sway = Math.sin(time / 1600 + index + vine) * 9;
        ctx.beginPath();
        ctx.moveTo(vineX, crownY + 15);
        ctx.bezierCurveTo(vineX + sway, crownY + 105, vineX - sway, crownY + 170, vineX + 5, crownY + 230);
        ctx.stroke();
      }

      const mistX = x + Math.sin(time / 3600 + index) * 48;
      const mist = ctx.createRadialGradient(mistX, 470, 8, mistX, 470, 205);
      mist.addColorStop(0, "rgba(177, 190, 141, .07)");
      mist.addColorStop(1, "rgba(177, 190, 141, 0)");
      ctx.fillStyle = mist;
      ctx.fillRect(x - 230, 290, 460, 300);
    }

    drawBackground(ctx, BASE_WIDTH, BASE_HEIGHT, time);
    if (camera.x < BASE_WIDTH * 1.2) drawForeground(ctx, BASE_WIDTH, BASE_HEIGHT);
  }

  function getPlatformSegments(entry) {
    const left = entry.currentX === undefined ? entry.x : entry.currentX;
    if (entry.type !== "broken") return [{ left, right: left + entry.width }];
    const gap = Math.min(34, entry.width * .24);
    const segmentWidth = (entry.width - gap) / 2;
    return [
      { left, right: left + segmentWidth },
      { left: left + segmentWidth + gap, right: left + entry.width }
    ];
  }

  function drawWorldPlatforms(ctx, time) {
    platforms.forEach((entry) => {
      if (entry.hiddenUntil > time) return;
      const segments = getPlatformSegments(entry);
      const isGround = entry.type === "ground";
      const faceColor = entry.type === "pedestal" ? "#4c4a37" : isGround ? "#262f22" : "#3c4030";
      const topColor = entry.type === "pedestal" ? "#8c805d" : entry.type === "moving" ? "#777456" : "#716b4f";
      segments.forEach((segment, index) => {
        const segmentWidth = segment.right - segment.left;
        ctx.fillStyle = "rgba(2, 8, 5, .42)";
        ctx.fillRect(segment.left + 3, entry.y + 7, segmentWidth, entry.thickness + 6);
        ctx.fillStyle = faceColor;
        ctx.fillRect(segment.left, entry.y + 7, segmentWidth, entry.thickness);
        ctx.fillStyle = topColor;
        ctx.beginPath();
        ctx.moveTo(segment.left, entry.y);
        ctx.lineTo(segment.right - 4, entry.y);
        ctx.lineTo(segment.right, entry.y + 7);
        ctx.lineTo(segment.left + 3, entry.y + 7);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "rgba(210, 197, 151, .48)";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(segment.left + 4, entry.y + 1);
        ctx.lineTo(segment.right - 7, entry.y + 1);
        ctx.stroke();

        if (!isGround && segmentWidth > 65) {
          ctx.strokeStyle = "rgba(28, 34, 26, .72)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(segment.left + segmentWidth * .28, entry.y + 10);
          ctx.lineTo(segment.left + segmentWidth * .35, entry.y + 18);
          ctx.lineTo(segment.left + segmentWidth * .31, entry.y + 24);
          ctx.moveTo(segment.left + segmentWidth * .68, entry.y + 12);
          ctx.lineTo(segment.left + segmentWidth * .62, entry.y + 22);
          ctx.stroke();
        }
        if (entry.type === "crumbling") {
          const warning = Math.min(1, entry.collapseTimer / platformCollapseDelay());
          if (warning > 0) {
            ctx.strokeStyle = `rgba(218, 164, 83, ${warning * .85})`;
            ctx.beginPath();
            ctx.moveTo(segment.left + segmentWidth * .5, entry.y + 1);
            ctx.lineTo(segment.left + segmentWidth * .43, entry.y + 10);
            ctx.lineTo(segment.left + segmentWidth * .56, entry.y + 17);
            ctx.lineTo(segment.left + segmentWidth * .49, entry.y + 27);
            ctx.stroke();
          }
        }
      });

      if (entry.checkpoint) {
        const flagX = entry.currentX + Math.min(entry.width - 22, Math.max(22, entry.width * .76));
        ctx.strokeStyle = checkpoint.platformId === entry.id ? "#e5cb83" : "rgba(196, 177, 119, .55)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(flagX, entry.y - 2);
        ctx.lineTo(flagX, entry.y - 38);
        ctx.stroke();
        ctx.fillStyle = checkpoint.platformId === entry.id ? "#d7bd77" : "#777354";
        ctx.beginPath();
        ctx.moveTo(flagX, entry.y - 36);
        ctx.lineTo(flagX + 20, entry.y - 30);
        ctx.lineTo(flagX, entry.y - 24);
        ctx.closePath();
        ctx.fill();
      }
    });
  }

  function drawMovingHazards(ctx, time) {
    hazards.forEach((hazard, index) => {
      const x = hazard.currentX === undefined ? hazard.x : hazard.currentX;
      const y = hazard.currentY === undefined ? hazard.y : hazard.currentY;
      const pulse = .65 + Math.sin(time / 170 + index) * .12;
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = "rgba(5, 11, 8, .52)";
      ctx.beginPath();
      ctx.ellipse(0, hazard.height * .45, hazard.width * .8, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#414332";
      ctx.strokeStyle = `rgba(220, 187, 111, ${pulse})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(-hazard.width / 2, -hazard.height / 2, hazard.width, hazard.height);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "rgba(221, 193, 128, .7)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-hazard.width * .32, -hazard.height * .16);
      ctx.lineTo(hazard.width * .32, hazard.height * .16);
      ctx.moveTo(hazard.width * .32, -hazard.height * .16);
      ctx.lineTo(-hazard.width * .32, hazard.height * .16);
      ctx.stroke();
      ctx.restore();
    });
  }

  function timeSafeNow() {
    return endingCinematic ? endingCinematic.elapsed : performance.now();
  }

  function updateGateAnimation(time) {
    if (!gameStarted || !gate.animating || paused || gameTransitioning) return;
    const remainingDuration = Math.max(100, 2600 * (1 - gate.animationStartProgress));
    const progress = Math.min(1, (time - gate.animationStartedAt) / remainingDuration);
    const eased = 1 - Math.pow(1 - progress, 3);
    gate.openProgress = gate.animationStartProgress + (1 - gate.animationStartProgress) * eased;
    scheduleLevelOneSave();
    if (progress >= 1) {
      completeGateOpening();
    }
  }

  function completeGateOpening() {
    gate.openProgress = 1;
    gate.animating = false;
    gate.opened = true;
    levelCompleted = false;
    setSaveStatus("THE GATE OPENS — STEP THROUGH TO CONTINUE", false);
    saveLevelOneProgress();
    refreshNearbyClue();
  }

  function canCompleteExpedition() {
    return currentLevelId === levels.length
      && gate.opened
      && levels.slice(0, -1).every((level) => campaign.levels[level.id] && campaign.levels[level.id].completed === true);
  }

  function beginEndingCinematic() {
    if (endingPlayed || endingCinematic || !canCompleteExpedition()) return;
    endingPlayed = true;
    endingCinematic = {
      startedAt: performance.now(),
      elapsed: 0,
      lastUpdatedAt: performance.now(),
      startX: player.x,
      startY: player.y,
      startCameraX: camera.x,
      revealStarted: false,
      finished: false
    };
    gameTransitioning = true;
    paused = true;
    player.vx = 0;
    player.verticalVelocity = 0;
    player.jumpRequested = false;
    player.target = null;
    pressedKeys.clear();
    cancelJoystickInput();
    document.getElementById("interaction-prompt").hidden = true;
    document.getElementById("ending-actions").hidden = true;
    const overlay = document.getElementById("ending-cinematic");
    overlay.classList.remove("is-flashing", "is-revealing", "is-title-visible", "is-quote-visible", "is-end-visible", "is-finished");
    overlay.classList.add("is-approaching");
    overlay.hidden = false;
    saveLevelOneProgress();
  }

  function updateEndingCinematic(time) {
    if (!endingCinematic) return;
    const motionScale = settings.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches ? .55 : 1;
    const elapsed = (time - endingCinematic.startedAt) / motionScale;
    endingCinematic.elapsed = elapsed;
    const approach = Math.min(1, elapsed / 2100);
    const easedApproach = 1 - Math.pow(1 - approach, 3);
    player.x = endingCinematic.startX + (gate.x + 92 - endingCinematic.startX) * easedApproach;
    player.y = endingCinematic.startY;
    player.facingX = 1;
    player.walkTime += Math.min(.05, Math.max(0, (time - endingCinematic.lastUpdatedAt) / 1000)) * 2;
    endingCinematic.lastUpdatedAt = time;
    camera.x = endingCinematic.startCameraX + (gate.x + 26 - endingCinematic.startCameraX) * easedApproach;
    camera.zoom = 1 + .12 * easedApproach;

    const overlay = document.getElementById("ending-cinematic");
    if (elapsed >= 1850) overlay.classList.add("is-flashing");
    if (elapsed >= ENDING_REVEAL_START_MS && !endingCinematic.revealStarted) {
      endingCinematic.revealStarted = true;
      overlay.classList.remove("is-approaching", "is-flashing");
      overlay.classList.add("is-revealing");
    }
    if (elapsed >= ENDING_TITLE_DELAY_MS) overlay.classList.add("is-title-visible");
    if (elapsed >= ENDING_QUOTE_DELAY_MS) overlay.classList.add("is-quote-visible");
    if (elapsed >= ENDING_END_DELAY_MS) overlay.classList.add("is-end-visible");
    if (elapsed >= ENDING_BUTTONS_DELAY_MS && !endingCinematic.finished) {
      endingCinematic.finished = true;
      overlay.classList.add("is-finished");
      document.getElementById("ending-actions").hidden = false;
      document.getElementById("ending-play-again").focus({ preventScroll: true });
      saveLevelOneProgress();
    }
  }

  function drawEndingLandscape(ctx, time) {
    const horizon = height * .64;
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, "#111b2b");
    sky.addColorStop(.42, "#39485a");
    sky.addColorStop(.67, "#bd8d69");
    sky.addColorStop(1, "#17251f");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);

    const sunX = width * .7;
    const sunY = horizon - height * .055 + Math.sin(time / 1800) * 3;
    const glow = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, height * .42);
    glow.addColorStop(0, "rgba(255, 225, 167, .88)");
    glow.addColorStop(.12, "rgba(251, 207, 142, .36)");
    glow.addColorStop(1, "rgba(239, 188, 132, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = "rgba(36, 48, 57, .62)";
    ctx.beginPath();
    ctx.moveTo(0, horizon + height * .08);
    for (let index = 0; index <= 8; index++) {
      const x = width * index / 8;
      const peak = horizon - height * (.15 + (index % 3) * .045);
      ctx.lineTo(x, peak);
      ctx.lineTo(x + width / 16, horizon + height * .1);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "rgba(22, 38, 34, .72)";
    ctx.beginPath();
    ctx.moveTo(0, horizon + height * .18);
    for (let index = 0; index <= 10; index++) {
      const x = width * index / 10;
      ctx.lineTo(x, horizon - height * (.035 + Math.sin(index * 2 + time / 2600) * .018));
      ctx.lineTo(x + width / 20, horizon + height * .2);
    }
    ctx.lineTo(width, height);
    ctx.lineTo(0, height);
    ctx.closePath();
    ctx.fill();

    const ground = ctx.createLinearGradient(0, horizon, 0, height);
    ground.addColorStop(0, "rgba(35, 48, 38, .32)");
    ground.addColorStop(1, "#101a17");
    ctx.fillStyle = ground;
    ctx.fillRect(0, horizon, width, height - horizon);

    ctx.save();
    ctx.globalCompositeOperation = "screen";
    for (let index = 0; index < 28; index++) {
      const drift = (time * (.009 + index % 4 * .002) + index * 97) % (height * .92);
      const x = (index * 173.7 + Math.sin(time / 1700 + index) * 28) % width;
      const y = height - drift;
      const alpha = .2 + (Math.sin(time / 520 + index * 1.7) + 1) * .2;
      ctx.fillStyle = `rgba(255, 221, 160, ${alpha})`;
      ctx.beginPath();
      ctx.arc(x, y, 1 + (index % 3) * .55, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    const characterScale = Math.min(width / 1280, height / 720);
    ctx.save();
    ctx.translate(width * .36, height * .79);
    ctx.scale(characterScale, characterScale);
    ctx.fillStyle = "rgba(5, 12, 12, .68)";
    ctx.beginPath();
    ctx.ellipse(0, 6, 39, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#17201e";
    ctx.beginPath();
    ctx.moveTo(-11, -66);
    ctx.quadraticCurveTo(-22, -52, -20, -32);
    ctx.lineTo(-27, 0);
    ctx.lineTo(-12, 0);
    ctx.lineTo(-5, -24);
    ctx.lineTo(3, 0);
    ctx.lineTo(18, 0);
    ctx.lineTo(11, -39);
    ctx.lineTo(17, -59);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#252a24";
    ctx.beginPath();
    ctx.arc(0, -78, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(229, 198, 137, .65)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-10, -87);
    ctx.quadraticCurveTo(0, -101, 11, -87);
    ctx.stroke();
    ctx.restore();
  }

  function playAgainFromBeginning() {
    endingCinematic = null;
    endingPlayed = false;
    currentLevelId = 1;
    campaign.activeLevel = 1;
    startNewExpedition();
  }

  function beginGateOpening() {
    gate.solved = true;
    gate.sequence = gateSequenceOrder.slice();
    gate.animating = true;
    gate.opened = false;
    gate.animationStartProgress = gate.openProgress;
    gate.animationStartedAt = performance.now();
    gate.pauseStartedAt = 0;
    if (settings.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      completeGateOpening();
      return;
    }
    scheduleLevelOneSave();
  }

  function startLevelTransition() {
    if (currentLevelId >= 3 || !gate.opened || gameTransitioning) return;
    const nextLevelId = currentLevelId + 1;
    camera.zoom = 1;
    const next = levelBlueprints[nextLevelId];
    campaign.unlockedLevel = Math.max(campaign.unlockedLevel, nextLevelId);
    levelCompleted = true;
    campaign.activeLevel = currentLevelId;
    saveLevelOneProgress();
    gameTransitioning = true;
    player.vx = 0;
    player.verticalVelocity = 0;
    player.target = null;
    pressedKeys.clear();
    const transition = document.getElementById("level-transition");
    document.getElementById("transition-title").textContent = next.introTitle;
    document.getElementById("transition-subtitle").textContent = next.introSubtitle;
    document.getElementById("transition-kicker").textContent = `LEVEL ${String(nextLevelId).padStart(2, "0")} · THE GATE REMEMBERS`;
    transition.hidden = false;
    if (settings.reduceMotion || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finishLevelTransition(nextLevelId);
      return;
    }
    transition.classList.remove("is-revealing");
    void transition.offsetWidth;
    transition.classList.add("is-revealing");
    levelTransitionTimeout = window.setTimeout(() => finishLevelTransition(nextLevelId), LEVEL_TRANSITION_DURATION_MS);
  }

  function finishLevelTransition(nextLevelId) {
    if (levelTransitionTimeout) window.clearTimeout(levelTransitionTimeout);
    levelTransitionTimeout = 0;
    document.getElementById("level-transition").hidden = true;
    document.getElementById("level-transition").classList.remove("is-revealing");
    currentLevelId = nextLevelId;
    camera.zoom = 1;
    campaign.activeLevel = nextLevelId;
    loadLevelDefinition(nextLevelId, false);
    gameStarted = false;
    gameTransitioning = false;
    pendingNewExpedition = true;
    saveLevelOneProgress();
    showIntroduction();
  }

  function drawClueSymbols(ctx, time) {
    clues.forEach((clue, index) => {
      const x = clue.x;
      const y = clue.y;
      const highlighted = (nearbyClue && nearbyClue.id === clue.id) || clue.discovered;
      const pulse = .38 + (Math.sin(time / 570 + index) + 1) * .12;
      const bob = Math.sin(time / 940 + index * 1.4) * 1.4;
      ctx.save();
      ctx.translate(x, y - bob);
      const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, highlighted ? 28 : 21);
      glow.addColorStop(0, `rgba(218, 187, 111, ${pulse * .58})`);
      glow.addColorStop(1, "rgba(218, 187, 111, 0)");
      ctx.fillStyle = glow;
      ctx.fillRect(-30, -30, 60, 60);
      ctx.save();
      ctx.setLineDash([1.5, 4]);
      ctx.lineDashOffset = -time / 180;
      ctx.strokeStyle = `rgba(222, 197, 137, ${highlighted ? .48 : .22})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, highlighted ? 18 : 14, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = `rgba(222, 197, 137, ${highlighted ? .9 : .58})`;
      ctx.lineWidth = highlighted ? 1.8 : 1.2;
      ctx.beginPath();
      ctx.arc(0, 0, highlighted ? 12 : 9, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = "#dcc58b";
      ctx.strokeStyle = "#dcc58b";
      ctx.lineWidth = 1.4;

      if (clue.kind === "gate") {
        ctx.beginPath();
        ctx.moveTo(0, -7); ctx.lineTo(7, 0); ctx.lineTo(0, 7); ctx.lineTo(-7, 0);
        ctx.closePath(); ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, -4); ctx.lineTo(0, 4);
        ctx.moveTo(-4, 0); ctx.lineTo(4, 0);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -13, 1.2, 0, Math.PI * 2);
        ctx.arc(-11, 0, 1.2, 0, Math.PI * 2);
        ctx.arc(11, 0, 1.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (clue.kind === "water") {
        for (let line = 0; line < 3; line++) {
          const lineY = -4 + line * 4;
          ctx.beginPath();
          ctx.moveTo(-7, lineY);
          ctx.quadraticCurveTo(-3, lineY - 3, 0, lineY);
          ctx.quadraticCurveTo(4, lineY + 3, 7, lineY);
          ctx.stroke();
        }
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 7); ctx.lineTo(0, -5);
        ctx.moveTo(0, 0); ctx.lineTo(-6, -6);
        ctx.moveTo(0, -2); ctx.lineTo(6, -9);
        ctx.moveTo(-6, -6); ctx.lineTo(-7, -2);
        ctx.moveTo(6, -9); ctx.lineTo(7, -5);
        ctx.stroke();
      }

      ctx.restore();
    });
  }

  function drawArtifacts(ctx, time) {
    artifacts.forEach((artifact) => {
      if (artifact.collected || !artifact.revealed) return;
      const { x, y } = getArtifactPosition(artifact);
      const bob = Math.sin(time / 430 + artifact.phase) * 2.2;
      const pulse = .58 + Math.sin(time / 520 + artifact.phase) * .18;
      const glowRgb = artifactVisuals[artifact.kind].glow;

      ctx.save();
      ctx.translate(x, y - bob);
      const glow = ctx.createRadialGradient(0, -11, 1, 0, -11, 31);
      glow.addColorStop(0, `rgba(${glowRgb}, ${pulse})`);
      glow.addColorStop(.42, `rgba(${glowRgb}, ${pulse * .25})`);
      glow.addColorStop(1, `rgba(${glowRgb}, 0)`);
      ctx.fillStyle = glow;
      ctx.fillRect(-34, -45, 68, 68);
      ctx.save();
      ctx.globalCompositeOperation = "screen";
      ctx.strokeStyle = `rgba(${glowRgb}, ${.24 + pulse * .2})`;
      ctx.lineWidth = .9;
      ctx.setLineDash([2.5, 4]);
      ctx.lineDashOffset = -time / 135;
      ctx.beginPath();
      ctx.ellipse(0, -15, 16, 5, Math.sin(time / 1300 + artifact.phase) * .12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = `rgba(${glowRgb}, .85)`;
      for (let sparkle = 0; sparkle < 3; sparkle++) {
        const angle = time / 1450 + artifact.phase + sparkle * Math.PI * 2 / 3;
        const sparkleX = Math.cos(angle) * 18;
        const sparkleY = -15 + Math.sin(angle) * 8;
        ctx.globalAlpha = .45 + (Math.sin(angle * 2) + 1) * .2;
        ctx.beginPath();
        ctx.arc(sparkleX, sparkleY, 1 + (sparkle % 2) * .35, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
      ctx.fillStyle = "rgba(12, 17, 12, .65)";
      ctx.beginPath();
      ctx.ellipse(0, 1, 14, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      if (artifact.kind === "disc") {
        const gold = ctx.createRadialGradient(-3, -19, 1, 0, -17, 12);
        gold.addColorStop(0, "#f3dfa2");
        gold.addColorStop(.48, "#c7a355");
        gold.addColorStop(1, "#755b32");
        ctx.fillStyle = gold;
        ctx.beginPath();
        ctx.arc(0, -17, 10.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#e9d496";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(0, -17, 7.1, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = "#6e552e";
        ctx.lineWidth = 1;
        for (let ray = 0; ray < 8; ray++) {
          const angle = ray * Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(Math.cos(angle) * 3, -17 + Math.sin(angle) * 3);
          ctx.lineTo(Math.cos(angle) * 5.2, -17 + Math.sin(angle) * 5.2);
          ctx.stroke();
        }
        ctx.fillStyle = "#ead99d";
        ctx.beginPath(); ctx.arc(0, -17, 1.7, 0, Math.PI * 2); ctx.fill();
      } else if (artifact.kind === "idol") {
        ctx.fillStyle = "#527458";
        ctx.beginPath();
        ctx.moveTo(-8, -8); ctx.lineTo(-7, -21); ctx.lineTo(-4, -26);
        ctx.lineTo(4, -26); ctx.lineTo(7, -21); ctx.lineTo(8, -8);
        ctx.lineTo(5, -4); ctx.lineTo(-5, -4); ctx.closePath(); ctx.fill();
        ctx.fillStyle = "#789665";
        ctx.beginPath(); ctx.arc(0, -25, 5.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#293d2d";
        ctx.beginPath();
        ctx.moveTo(-8, -10); ctx.lineTo(-12, -5); ctx.lineTo(-9, -3);
        ctx.lineTo(0, -7); ctx.lineTo(9, -3); ctx.lineTo(12, -5);
        ctx.lineTo(8, -10); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "#c1ad70";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(-5, -17); ctx.lineTo(5, -17);
        ctx.moveTo(-3, -12); ctx.lineTo(3, -12);
        ctx.stroke();
        ctx.fillStyle = "#d5c17e";
        ctx.beginPath(); ctx.arc(-2, -25, 1, 0, Math.PI * 2); ctx.arc(2, -25, 1, 0, Math.PI * 2); ctx.fill();
      } else {
        const amber = ctx.createLinearGradient(-7, -31, 8, -5);
        amber.addColorStop(0, "#f3d992");
        amber.addColorStop(.45, "#c4883d");
        amber.addColorStop(1, "#73502f");
        ctx.fillStyle = amber;
        ctx.beginPath();
        ctx.moveTo(0, -33); ctx.lineTo(8, -18); ctx.lineTo(5, -7);
        ctx.lineTo(-5, -7); ctx.lineTo(-9, -18); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = "rgba(255, 230, 160, .8)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, -31); ctx.lineTo(1, -18); ctx.lineTo(-5, -8);
        ctx.moveTo(1, -18); ctx.lineTo(7, -19);
        ctx.stroke();
      }

      ctx.strokeStyle = `rgba(${glowRgb}, ${pulse})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 1, 13 + pulse * 2, 4, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function createPickupEffect(x, y, time, kind) {
    const particles = Array.from({ length: 16 }, (_, index) => ({
      angle: index * Math.PI * 2 / 16,
      distance: 19 + (index % 4) * 6,
      size: 1.4 + (index % 3) * .55
    }));
    pickupEffects.push({ x, y, startedAt: time, particles, glow: artifactVisuals[kind].glow });
  }

  function drawPickupEffects(ctx, time) {
    for (let i = pickupEffects.length - 1; i >= 0; i--) {
      const effect = pickupEffects[i];
      const progress = (time - effect.startedAt) / 850;
      if (progress >= 1) {
        pickupEffects.splice(i, 1);
        continue;
      }
      const alpha = 1 - progress;
      const scale = 1;
      const centerY = effect.y - progress * 10;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.globalCompositeOperation = "screen";
      const flare = ctx.createRadialGradient(effect.x, centerY, 0, effect.x, centerY, 22 * scale);
      flare.addColorStop(0, `rgba(${effect.glow}, .48)`);
      flare.addColorStop(1, `rgba(${effect.glow}, 0)`);
      ctx.fillStyle = flare;
      ctx.fillRect(effect.x - 22 * scale, centerY - 22 * scale, 44 * scale, 44 * scale);
      for (let ring = 0; ring < 2; ring++) {
        const ringProgress = Math.min(1, progress + ring * .16);
        ctx.strokeStyle = `rgba(${effect.glow}, ${.8 - ring * .2})`;
        ctx.lineWidth = (2 - progress) * scale;
        ctx.beginPath();
        ctx.arc(effect.x, centerY, (6 + ring * 5 + ringProgress * 37) * scale, 0, Math.PI * 2);
        ctx.stroke();
      }
      effect.particles.forEach((particle) => {
        const distance = particle.distance * progress * scale;
        ctx.fillStyle = `rgba(${effect.glow}, ${particle.size > 2 ? .95 : .7})`;
        ctx.beginPath();
        ctx.arc(
          effect.x + Math.cos(particle.angle) * distance,
          effect.y + Math.sin(particle.angle) * distance - progress * 15 * scale,
          particle.size * scale * alpha,
          0,
          Math.PI * 2
        );
        ctx.fill();
      });
      ctx.restore();
    }
  }

  function updateInventoryDisplay() {
    const count = artifacts.filter((artifact) => artifact.collected).length;
    document.getElementById("inventory-count").textContent = String(count);
    const slots = document.querySelectorAll(".inventory-slot");
    document.querySelector(".inventory-panel").setAttribute(
      "aria-label",
      `Relic inventory: ${count} of ${artifacts.length} recovered.`
    );
    slots.forEach((slot, index) => {
      const artifact = artifacts[index];
      slot.dataset.artifactSlot = artifact ? artifact.id : "";
      slot.classList.toggle("is-collected", Boolean(artifact && artifact.collected));
      slot.title = artifact ? `${artifact.name}${artifact.collected ? " — recovered" : artifact.revealed ? " — revealed" : " — hidden"}` : "Empty relic slot";
      slot.querySelector("i").textContent = artifact ? artifactVisuals[artifact.kind].symbol : "";
    });
  }

  function updateCheckpointDisplay() {
    const status = document.getElementById("checkpoint-status");
    status.textContent = `CHECKPOINT · ${checkpoint.label}`;
    status.hidden = !gameStarted || gameOver;
  }

  function updateHealthDisplay() {
    const hearts = document.querySelectorAll(".health-heart");
    hearts.forEach((heart, index) => {
      heart.classList.toggle("is-full", index < health);
      heart.setAttribute("aria-label", index < health ? "Full heart" : "Empty heart");
    });
    document.getElementById("health-hearts").setAttribute("aria-label", `${health} of ${MAX_HEALTH} hearts`);
  }

  function updateJournalButton() {
    const count = clues.filter((clue) => clue.discovered).length;
    document.getElementById("clue-count").textContent = String(count);
    document.getElementById("journal-button").textContent = `FIELD NOTES · ${count}`;
  }

  function renderJournal() {
    const entries = document.getElementById("journal-entries");
    const discovered = clues.filter((clue) => clue.discovered);
    entries.replaceChildren();
    document.getElementById("journal-empty").hidden = discovered.length > 0;
    discovered.forEach((clue) => {
      const entry = document.createElement("article");
      entry.className = "journal-entry";
      const title = document.createElement("h3");
      title.textContent = clue.title;
      const translation = document.createElement("p");
      translation.textContent = clue.translation;
      entry.append(title, translation);
      entries.append(entry);
    });
  }

  function setSaveStatus(message, isError) {
    const status = document.getElementById("save-status");
    status.textContent = message;
    status.classList.toggle("is-error", Boolean(isError));
    status.hidden = !message;
    window.clearTimeout(saveStatusTimeout);
    saveStatusTimeout = 0;
    if (message && !isError) {
      saveStatusTimeout = window.setTimeout(() => {
        status.hidden = true;
        saveStatusTimeout = 0;
      }, 1800);
    }
  }

  function scheduleLevelOneSave() {
    if (!hasStartedGame || saveTimeout) return;
    saveTimeout = window.setTimeout(() => {
      saveTimeout = 0;
      saveLevelOneProgress();
    }, 500);
  }

  function saveLevelOneProgress(persistUnstartedCampaign) {
    if (!hasStartedGame && !persistUnstartedCampaign) return;
    campaign.version = 2;
    campaign.activeLevel = currentLevelId;
    campaign.hasStartedGame = hasStartedGame;
    campaign.pendingNewExpedition = pendingNewExpedition;
    campaign.settings = { ...settings };
    campaign.levels[currentLevelId] = getActiveLevelProgress();
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(campaign));
      const firstSave = !savedProgressAvailable;
      savedProgressAvailable = true;
      lastSaveError = "";
      if (firstSave) setSaveStatus("PROGRESS SAVED", false);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (lastSaveError !== message) {
        console.error("Unable to save expedition progress.", error);
        setSaveStatus("PROGRESS COULD NOT BE SAVED", true);
      }
      lastSaveError = message;
    }
  }

  function getActiveLevelProgress() {
    return {
      health,
      artifacts: artifacts.filter((artifact) => artifact.collected).map((artifact) => artifact.id),
      clues: clues.filter((clue) => clue.discovered).map((clue) => clue.id),
      revealed: artifacts.filter((artifact) => artifact.revealed).map((artifact) => artifact.id),
      player: {
        x: player.x, y: player.y, verticalVelocity: player.verticalVelocity,
        grounded: player.grounded, platformId: player.platformId, facingX: player.facingX
      },
      checkpoint: {
        x: checkpoint.x, y: checkpoint.y, platformId: checkpoint.platformId, label: checkpoint.label
      },
      gate: {
        sequence: gate.sequence.slice(), solved: gate.solved,
        openProgress: gate.openProgress, opened: gate.opened
      },
      levelCompleted,
      completed: levelCompleted,
      victoryDismissed
    };
  }

  function isFiniteNumber(value) {
    return typeof value === "number" && Number.isFinite(value);
  }

  function restoreLevelOneProgress() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(SAVE_KEY);
    } catch (error) {
      console.error("Unable to read expedition progress.", error);
      setSaveStatus("SAVED PROGRESS IS UNAVAILABLE", true);
      return;
    }
    if (!raw) {
      try {
        const legacyRaw = window.localStorage.getItem(LEGACY_SAVE_KEY);
        if (legacyRaw) {
          const legacy = JSON.parse(legacyRaw);
          if (legacy && legacy.version === 1 && legacy.hasStartedGame === true) {
            campaign.activeLevel = 1;
            campaign.unlockedLevel = legacy.levelCompleted ? 2 : 1;
            campaign.hasStartedGame = true;
            campaign.levels[1] = {
              artifacts: Array.isArray(legacy.artifacts) ? legacy.artifacts : [],
              clues: Array.isArray(legacy.clues) ? legacy.clues : [],
              revealed: [],
              health: Number.isInteger(legacy.health) ? Math.max(1, Math.min(MAX_HEALTH, legacy.health)) : MAX_HEALTH
            };
            if (legacy.settings && typeof legacy.settings === "object") campaign.settings = legacy.settings;
            raw = JSON.stringify(campaign);
          }
        }
      } catch (error) {
        console.error("Unable to migrate saved Level 1 progress.", error);
        setSaveStatus("SAVED PROGRESS COULD NOT BE LOADED", true);
      }
    }
    if (!raw) {
      loadLevelDefinition(1, false);
      return;
    }

    try {
      const loaded = JSON.parse(raw);
      if (!loaded || loaded.version !== 2 || !loaded.levels || typeof loaded.levels !== "object") {
        setSaveStatus("SAVED PROGRESS IS INVALID", true);
        loadLevelDefinition(1, false);
        return;
      }
      campaign.version = 2;
      campaign.activeLevel = Number.isInteger(loaded.activeLevel) && levelBlueprints[loaded.activeLevel]
        ? loaded.activeLevel : 1;
      campaign.unlockedLevel = Number.isInteger(loaded.unlockedLevel)
        ? Math.max(1, Math.min(3, loaded.unlockedLevel)) : 1;
      campaign.levels = loaded.levels;
      let completedUnlockedLevel = 1;
      if (campaign.levels[1] && campaign.levels[1].completed === true) completedUnlockedLevel = 2;
      if (completedUnlockedLevel >= 2 && campaign.levels[2] && campaign.levels[2].completed === true) {
        completedUnlockedLevel = 3;
      }
      campaign.unlockedLevel = completedUnlockedLevel;
      campaign.hasStartedGame = loaded.hasStartedGame === true;
      campaign.pendingNewExpedition = campaign.hasStartedGame && loaded.pendingNewExpedition === true;
      if (loaded.settings && typeof loaded.settings === "object") {
        settings.reduceMotion = loaded.settings.reduceMotion === true;
        settings.showControlHints = loaded.settings.showControlHints !== false;
      }
      currentLevelId = Math.min(campaign.activeLevel, campaign.unlockedLevel);
      hasStartedGame = campaign.hasStartedGame;
      pendingNewExpedition = campaign.pendingNewExpedition;
      loadLevelDefinition(currentLevelId, true);
      savedProgressAvailable = hasStartedGame;
    } catch (error) {
      console.error("Unable to parse expedition progress.", error);
      setSaveStatus("SAVED PROGRESS COULD NOT BE LOADED", true);
      hasStartedGame = false;
      savedProgressAvailable = false;
      campaign.activeLevel = 1;
      campaign.unlockedLevel = 1;
      campaign.levels = {};
      loadLevelDefinition(1, false);
    }
  }

  function restoreActiveLevelProgress(progress) {
    if (!progress || typeof progress !== "object") return;
    const collected = Array.isArray(progress.artifacts) ? progress.artifacts : [];
    const discovered = Array.isArray(progress.clues) ? progress.clues : [];
    clues.forEach((clue) => {
      clue.discovered = discovered.includes(clue.id);
    });
    artifacts.forEach((artifact) => {
      artifact.collected = collected.includes(artifact.id);
      artifact.revealed = !artifact.collected && clues.some((clue) =>
        clue.discovered && clue.artifactId === artifact.id
      );
    });
    if (Number.isInteger(progress.health)) health = Math.max(0, Math.min(MAX_HEALTH, progress.health));
    if (progress.player && isFiniteNumber(progress.player.x) && isFiniteNumber(progress.player.y)) {
      player.x = Math.max(PLAYER_HITBOX_WIDTH / 2, Math.min(activeLevel.worldWidth - PLAYER_HITBOX_WIDTH / 2, progress.player.x));
      player.y = Math.max(0, Math.min(BASE_HEIGHT + 180, progress.player.y));
      player.verticalVelocity = isFiniteNumber(progress.player.verticalVelocity)
        ? Math.max(-1400, Math.min(1400, progress.player.verticalVelocity)) : 0;
      player.grounded = progress.player.grounded === true;
      player.platformId = platforms.some((entry) => entry.id === progress.player.platformId)
        ? progress.player.platformId : null;
      player.facingX = progress.player.facingX === -1 ? -1 : 1;
      if (player.grounded) {
        const support = platforms.find((entry) => entry.id === player.platformId);
        if (support && platformSupportsPlayer(support, player.x)) {
          player.y = support.y;
          player.verticalVelocity = 0;
        } else {
          player.grounded = false;
          player.platformId = null;
        }
      }
    }
    if (progress.checkpoint && isFiniteNumber(progress.checkpoint.x) && isFiniteNumber(progress.checkpoint.y)) {
      const support = platforms.find((entry) => entry.id === progress.checkpoint.platformId);
      if (support) {
        checkpoint.platformId = support.id;
        checkpoint.x = Math.max(support.currentX + 16, Math.min(support.currentX + support.width - 16, progress.checkpoint.x));
        checkpoint.y = support.y;
        checkpoint.label = typeof progress.checkpoint.label === "string" ? progress.checkpoint.label : "CHECKPOINT";
      }
    }
    if (currentLevelId === 2 && progress.player && progress.player.grounded === true && !player.grounded) {
      const support = platforms.find((entry) => entry.id === checkpoint.platformId);
      if (support) {
        player.x = checkpoint.x;
        player.y = checkpoint.y;
        player.verticalVelocity = 0;
        player.platformId = support.id;
        player.grounded = true;
      }
    }
    if (progress.gate && Array.isArray(progress.gate.sequence)) {
      const sequenceIsValid = progress.gate.sequence.length <= gateSequenceOrder.length
        && progress.gate.sequence.every((id, index) => id === gateSequenceOrder[index]);
      gate.sequence = sequenceIsValid ? progress.gate.sequence.slice() : [];
      gate.solved = progress.gate.solved === true && gate.sequence.length === gateSequenceOrder.length
        && artifacts.every((artifact) => artifact.collected);
      gate.opened = progress.gate.opened === true && gate.solved;
      gate.openProgress = gate.opened ? 1
        : isFiniteNumber(progress.gate.openProgress) ? Math.max(0, Math.min(.99, progress.gate.openProgress)) : 0;
    }
    levelCompleted = progress.levelCompleted === true && currentLevelId === 3 && gate.opened;
    victoryDismissed = progress.victoryDismissed === true;
    gameOver = health === 0;
    if (gameOver) health = 0;
    camera.x = Math.max(BASE_WIDTH / 2, Math.min(activeLevel.worldWidth - BASE_WIDTH / 2, player.x));
    camera.y = Math.max(250, Math.min(470, player.y - 80));
  }

  function updateControlHints() {
    document.querySelector(".game-shell").classList.toggle("hide-control-hints", !settings.showControlHints);
    document.getElementById("reduced-game-motion").checked = settings.reduceMotion;
    document.getElementById("show-control-hints").checked = settings.showControlHints;
  }

  function showPickupFeedback(artifact) {
    const toast = document.getElementById("pickup-toast");
    document.getElementById("pickup-name").textContent = artifact.name;
    document.getElementById("pickup-icon").textContent = artifactVisuals[artifact.kind].symbol;
    toast.setAttribute("aria-label", `${artifact.name} recovered.`);
    toast.classList.remove("is-visible");
    void toast.offsetWidth;
    toast.classList.add("is-visible");
    window.clearTimeout(pickupTimeout);
    pickupTimeout = window.setTimeout(() => {
      toast.classList.remove("is-visible");
      pickupTimeout = 0;
    }, 2400);
  }

  function collectNearbyArtifacts(time) {
    if (!activeArtifact || activeArtifact.collected || !activeArtifact.revealed) return;
    activeArtifact.collected = true;
    const position = getArtifactPosition(activeArtifact);
    createPickupEffect(position.x, position.y, time, activeArtifact.kind);
    updateInventoryDisplay();
    showPickupFeedback(activeArtifact);
    activeArtifact = null;
    document.getElementById("relic-inspection-overlay").hidden = true;
    saveLevelOneProgress();
    refreshNearbyClue();
  }

  function openRelicInspection(artifact) {
    if (!artifact || artifact.collected || !artifact.revealed || activeArtifact || paused || journalOpen || gatePuzzleOpen) return;
    activeArtifact = artifact;
    pressedKeys.clear();
    player.jumpRequested = false;
    player.vx = 0;
    player.verticalVelocity = 0;
    player.target = null;
    document.getElementById("relic-inspection-kicker").textContent = `RELIC HISTORY · LEVEL ${String(currentLevelId).padStart(2, "0")}`;
    document.getElementById("relic-inspection-title").textContent = artifact.name;
    document.getElementById("relic-inspection-history").textContent = artifact.history;
    document.getElementById("relic-collect").textContent = `ADD ${artifact.name.toUpperCase()} TO INVENTORY`;
    document.getElementById("interaction-prompt").hidden = true;
    document.getElementById("relic-inspection-overlay").hidden = false;
    document.getElementById("relic-collect").focus({ preventScroll: true });
  }

  function closeRelicInspection() {
    if (!activeArtifact) return;
    activeArtifact = null;
    document.getElementById("relic-inspection-overlay").hidden = true;
    refreshNearbyClue();
  }

  function resetExpeditionFindings() {
    platforms.forEach((entry) => {
      entry.x = entry.baseX;
      entry.currentX = entry.baseX;
      entry.y = entry.baseY;
      entry.previousY = entry.baseY;
      entry.collapseTimer = 0;
      entry.hiddenUntil = 0;
    });
    artifacts.forEach((artifact) => {
      artifact.collected = false;
      artifact.revealed = false;
    });
    clues.forEach((clue) => { clue.discovered = false; });
    hazards.forEach((hazard) => { hazard.currentX = hazard.x; hazard.currentY = hazard.y; });
    pickupEffects.length = 0;
    gate.sequence = [];
    gate.solved = false;
    gate.openProgress = 0;
    gate.animationStartProgress = 0;
    gate.pauseStartedAt = 0;
    gate.animating = false;
    gate.opened = false;
    levelCompleted = false;
    victoryDismissed = false;
    hasStartedGame = false;
    gameOver = false;
    health = MAX_HEALTH;
    damageCooldown = 0;
    paused = false;
    gatePuzzleOpen = false;
    journalOpen = false;
    activeArtifact = null;
    const start = platforms.find((entry) => entry.checkpoint) || platforms[0];
    player.x = start.currentX + Math.min(150, start.width * .35);
    player.y = start.y;
    player.z = 0;
    player.verticalVelocity = 0;
    player.grounded = true;
    player.platformId = start.id;
    player.jumpRequested = false;
    player.vx = 0;
    player.vy = 0;
    player.walkTime = 0;
    player.facingX = 1;
    player.target = null;
    checkpoint.x = player.x;
    checkpoint.y = player.y;
    checkpoint.platformId = start.id;
    checkpoint.label = "START";
    camera.x = BASE_WIDTH / 2;
    camera.y = BASE_HEIGHT / 2;
    window.clearTimeout(saveTimeout);
    saveTimeout = 0;
    window.clearTimeout(pickupTimeout);
    pickupTimeout = 0;
    const toast = document.getElementById("pickup-toast");
    toast.classList.remove("is-visible");
    toast.removeAttribute("aria-label");
    document.getElementById("pickup-name").textContent = "";
    document.getElementById("pickup-icon").textContent = "✧";
    document.getElementById("gameover-overlay").hidden = true;
    document.getElementById("relic-inspection-overlay").hidden = true;
    document.getElementById("clue-overlay").hidden = true;
    document.getElementById("gate-puzzle-overlay").hidden = true;
    updateInventoryDisplay();
    updateHealthDisplay();
    updateJournalButton();
    renderJournal();
    updateCheckpointDisplay();
    saveLevelOneProgress();
  }

  function refreshNearbyClue() {
    const prompt = document.getElementById("interaction-prompt");
    const promptTitle = document.getElementById("interaction-title");
    const promptCaption = document.getElementById("interaction-caption");
    if (!gameStarted || activeClue || activeArtifact || gameOver || paused || journalOpen || gatePuzzleOpen || endingCinematic) {
      nearbyClue = null;
      nearbyArtifact = null;
      nearbyGate = false;
      prompt.hidden = true;
      return;
    }

    const gateDistance = Math.hypot(player.x - gate.x, player.y - (gate.y + 180));
    let closestClue = null;
    let closestDistance = Infinity;
    clues.forEach((clue) => {
      const distance = Math.hypot(player.x - clue.x, player.y - clue.y);
      if (distance <= clue.range && distance < closestDistance) {
        closestClue = clue;
        closestDistance = distance;
      }
    });
    let closestArtifact = null;
    let artifactDistance = Infinity;
    artifacts.forEach((artifact) => {
      if (!artifact.revealed || artifact.collected) return;
      const position = getArtifactPosition(artifact);
      const distance = Math.hypot(player.x - position.x, player.y - position.y);
      if (distance <= 76 && distance < artifactDistance) {
        closestArtifact = artifact;
        artifactDistance = distance;
      }
    });

    if (gateDistance <= gate.range && !gate.animating) {
      nearbyClue = null;
      nearbyArtifact = null;
      nearbyClue = null;
      nearbyGate = true;
      prompt.hidden = false;
      promptCaption.textContent = gate.opened ? "THE WAY IS OPEN" : "ANCIENT GATE";
      promptTitle.textContent = gate.opened ? "Enter the gate" : gate.solved ? "The gate is waking" : "Offer the relics";
      const offeringsAvailable = artifacts.every((artifact) => artifact.collected);
      const action = gate.opened ? "ENTER" : offeringsAvailable ? "SOLVE" : "INSPECT";
      document.getElementById("interaction-action").textContent = action;
      document.getElementById("mobile-interaction-action").textContent = `TAP TO ${action}`;
      prompt.setAttribute("aria-label", `Interact with the level gate. Press E or tap to ${action.toLowerCase()}.`);
      return;
    }

    nearbyGate = false;
    nearbyClue = closestClue;
    nearbyArtifact = closestArtifact;
    if (nearbyArtifact && (!nearbyClue || artifactDistance <= closestDistance)) {
      nearbyClue = null;
      prompt.hidden = false;
      promptCaption.textContent = "HIDDEN RELIC REVEALED";
      promptTitle.textContent = nearbyArtifact.name;
      document.getElementById("interaction-action").textContent = "INSPECT";
      document.getElementById("mobile-interaction-action").textContent = "TAP TO INSPECT";
      prompt.setAttribute("aria-label", `Inspect ${nearbyArtifact.name} and read its history. Press E or tap.`);
      return;
    }
    prompt.hidden = !nearbyClue;
    if (nearbyClue) {
      promptCaption.textContent = "INSCRIPTION NEARBY";
      promptTitle.textContent = nearbyClue.title;
      document.getElementById("interaction-action").textContent = nearbyClue.discovered ? "REVISIT" : "READ";
      document.getElementById("mobile-interaction-action").textContent = nearbyClue.discovered ? "TAP TO REVISIT" : "TAP TO READ";
      prompt.setAttribute("aria-label", `Read ${nearbyClue.title}. Press E or tap to inspect.`);
    } else {
      prompt.setAttribute("aria-label", "No interaction nearby.");
    }
  }

  function openClue(clue) {
    if (!clue || activeClue || paused || gatePuzzleOpen || journalOpen) return;
    activeClue = clue;
    pressedKeys.clear();
    player.jumpRequested = false;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    if (!clue.discovered) {
      clue.discovered = true;
      const revealedArtifact = artifacts.find((artifact) => artifact.id === clue.artifactId);
      if (revealedArtifact) revealedArtifact.revealed = true;
      const clueCount = clues.filter((entry) => entry.discovered).length;
      document.getElementById("clue-count").textContent = String(clueCount);
      updateInventoryDisplay();
      updateJournalButton();
      renderJournal();
      saveLevelOneProgress();
    }
    const clueIndex = clues.indexOf(clue) + 1;
    document.getElementById("clue-symbol").textContent = clue.symbol;
    document.getElementById("clue-index").textContent = `INSCRIPTION ${String(clueIndex).padStart(2, "0")} / ${String(clues.length).padStart(2, "0")}`;
    document.getElementById("clue-title").textContent = clue.title;
    document.getElementById("clue-body").textContent = clue.translation;
    document.getElementById("clue-overlay").hidden = false;
    document.getElementById("interaction-prompt").hidden = true;
    saveLevelOneProgress();
    document.getElementById("clue-close").focus({ preventScroll: true });
  }

  function closeClue() {
    if (!activeClue) return;
    activeClue = null;
    document.getElementById("clue-overlay").hidden = true;
    refreshNearbyClue();
    if (nearbyClue || nearbyGate) document.getElementById("interaction-prompt").focus({ preventScroll: true });
  }

  function takeDamage() {
    if (damageCooldown > 0 || gameOver) return;
    const playerHitboxes = [
      { left: player.x - 9, right: player.x + 9, top: player.y - PLAYER_HITBOX_HEIGHT, bottom: player.y - 46 },
      { left: player.x - 16, right: player.x + 11, top: player.y - 61, bottom: player.y - 30 },
      { left: player.x - 12, right: player.x + 12, top: player.y - 49, bottom: player.y - 22 },
      { left: player.x - 19, right: player.x - 7, top: player.y - 45, bottom: player.y - 26 },
      { left: player.x + 7, right: player.x + 19, top: player.y - 45, bottom: player.y - 26 },
      { left: player.x - 15, right: player.x - 3, top: player.y - 24, bottom: player.y - 2 },
      { left: player.x + 3, right: player.x + 15, top: player.y - 24, bottom: player.y - 2 }
    ];
    const hit = hazards.some((hazard) => {
      const left = hazard.currentX - hazard.width / 2;
      const right = hazard.currentX + hazard.width / 2;
      const top = hazard.currentY - hazard.height / 2;
      const bottom = hazard.currentY + hazard.height / 2;
      return playerHitboxes.some((playerRect) => (
        playerRect.left < right && playerRect.right > left
        && playerRect.top < bottom && playerRect.bottom > top
      ));
    });
    if (!hit) return;
    loseHeartAndRespawn("A moving obstacle struck you.");
  }

  function loseHeartAndRespawn(reason) {
    if (damageCooldown > 0 || gameOver) return;
    health = Math.max(0, health - 1);
    damageCooldown = 1.15;
    updateHealthDisplay();
    const lostHeart = document.querySelector(`[data-heart="${health}"]`);
    if (lostHeart) {
      lostHeart.classList.remove("is-losing");
      void lostHeart.offsetWidth;
      lostHeart.classList.add("is-losing");
    }
    if (health === 0) {
      gameOver = true;
      player.vx = 0;
      player.verticalVelocity = 0;
      player.target = null;
      document.getElementById("gameover-overlay").hidden = false;
      document.getElementById("gameover-restart").focus({ preventScroll: true });
      setSaveStatus("ALL HEARTS LOST", false);
    } else {
      setSaveStatus(`${reason} HEART LOST`, false);
      respawnAtCheckpoint();
    }
    saveLevelOneProgress();
  }

  function respawnAtCheckpoint() {
    pressedKeys.clear();
    player.x = checkpoint.x;
    player.y = checkpoint.y;
    player.platformId = checkpoint.platformId;
    player.z = 0;
    player.verticalVelocity = 0;
    player.jumpRequested = false;
    player.grounded = true;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    camera.x = Math.max(BASE_WIDTH / 2, Math.min(activeLevel.worldWidth - BASE_WIDTH / 2, player.x));
    camera.y = Math.max(250, Math.min(470, player.y - 80));
    updateHealthDisplay();
    updateCheckpointDisplay();
    setSaveStatus("CHECKPOINT RESTORED", false);
    saveLevelOneProgress();
  }

  function requestJump() {
    if (!gameStarted || gameOver || paused || activeClue || activeArtifact || journalOpen || gatePuzzleOpen || levelManagerOpen || gameTransitioning) return;
    if (player.grounded) player.jumpRequested = true;
  }

  function isMovementInputEnabled() {
    return gameStarted && !gameTransitioning && !activeClue && !activeArtifact && !levelManagerOpen
      && !paused && !journalOpen && !gatePuzzleOpen && !gameOver && !endingCinematic;
  }

  function openPauseMenu() {
    if (!gameStarted || gameOver || paused || gameTransitioning || activeClue || activeArtifact || journalOpen || gatePuzzleOpen) return;
    paused = true;
    gate.pauseStartedAt = gate.animating ? performance.now() : 0;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    pressedKeys.clear();
    document.getElementById("pause-overlay").hidden = false;
    saveLevelOneProgress();
    document.getElementById("pause-resume").focus({ preventScroll: true });
  }

  function resumeGame() {
    if (!paused || gameOver || endingCinematic) return;
    if (gate.animating && gate.pauseStartedAt) {
      gate.animationStartedAt += performance.now() - gate.pauseStartedAt;
      gate.pauseStartedAt = 0;
    }
    paused = false;
    document.getElementById("pause-overlay").hidden = true;
    document.getElementById("settings-overlay").hidden = true;
    canvas.focus({ preventScroll: true });
    refreshNearbyClue();
  }

  function openSettings() {
    settingsFromPause = paused;
    document.getElementById("pause-overlay").hidden = true;
    document.getElementById("settings-overlay").hidden = false;
    updateControlHints();
    document.getElementById("settings-close").focus({ preventScroll: true });
  }

  function closeSettings() {
    document.getElementById("settings-overlay").hidden = true;
    if (settingsFromPause && paused) {
      document.getElementById("pause-overlay").hidden = false;
      document.getElementById("pause-settings").focus({ preventScroll: true });
    } else {
      document.getElementById("pause-button").focus({ preventScroll: true });
    }
  }

  function openJournal() {
    if (!gameStarted || paused || activeClue || activeArtifact || gatePuzzleOpen || levelManagerOpen || gameTransitioning || gameOver) return;
    journalOpen = true;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    pressedKeys.clear();
    renderJournal();
    document.getElementById("journal-overlay").hidden = false;
    document.getElementById("journal-close").focus({ preventScroll: true });
    refreshNearbyClue();
  }

  function closeJournal() {
    if (!journalOpen) return;
    journalOpen = false;
    document.getElementById("journal-overlay").hidden = true;
    document.getElementById("journal-button").focus({ preventScroll: true });
    refreshNearbyClue();
  }

  function interactWithGate() {
    if (!nearbyGate || paused || activeClue || activeArtifact || journalOpen || gatePuzzleOpen || gameOver || endingCinematic) return;
    if (gate.opened) {
      if (currentLevelId === 3) {
        if (!canCompleteExpedition()) {
          setSaveStatus("COMPLETE EVERY EXPEDITION BEFORE ENTERING THE FINAL GATE", false);
          return;
        }
        levelCompleted = true;
        campaign.levels[currentLevelId] = getActiveLevelProgress();
        campaign.levels[currentLevelId].completed = true;
        saveLevelOneProgress();
        beginEndingCinematic();
      } else {
        startLevelTransition();
      }
      return;
    }
    const relicsCollected = artifacts.every((artifact) => artifact.collected);
    if (!relicsCollected) {
      setSaveStatus("THREE RELICS ARE NEEDED TO WAKE THE GATE", false);
      return;
    }
    gatePuzzleOpen = true;
    player.vx = 0;
    player.vy = 0;
    player.target = null;
    pressedKeys.clear();
    updateGatePuzzleDisplay();
    document.getElementById("gate-puzzle-overlay").hidden = false;
    document.getElementById("gate-puzzle-close").focus({ preventScroll: true });
    refreshNearbyClue();
  }

  function updateGatePuzzleDisplay() {
    const slots = document.querySelectorAll("[data-sequence-slot]");
    slots.forEach((slot, index) => {
      const selected = gate.sequence[index];
      slot.classList.toggle("is-filled", Boolean(selected));
      slot.firstChild.textContent = `${["I", "II", "III"][index]} `;
      const selectedArtifact = artifacts.find((artifact) => artifact.id === selected);
      slot.querySelector("span").textContent = selected
        ? getArtifactOfferingName(selectedArtifact)
        : ["FIRST", "SECOND", "THIRD"][index];
    });
    document.getElementById("gate-puzzle-feedback").textContent = gate.sequence.length
      ? "The offering is accepted. Choose the next relic."
      : "Read the field notes for the sequence.";
  }

  function getArtifactOfferingName(artifact) {
    return artifact ? artifact.name.replace(/^Carved\s+/i, "").toUpperCase() : "";
  }

  function buildGateOfferings() {
    const offerings = document.getElementById("gate-offerings");
    offerings.replaceChildren();
    artifacts.forEach((artifact) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.offering = artifact.id;
      button.setAttribute("aria-label", `Offer ${artifact.name}`);
      const icon = document.createElement("span");
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = artifactVisuals[artifact.kind].symbol;
      button.append(icon, document.createTextNode(getArtifactOfferingName(artifact)));
      button.addEventListener("click", () => chooseGateOffering(artifact.id));
      offerings.append(button);
    });
  }

  function chooseGateOffering(offeringId) {
    if (!gatePuzzleOpen || !gateSequenceOrder.includes(offeringId)) return;
    const expected = gateSequenceOrder[gate.sequence.length];
    if (offeringId !== expected) {
      gate.sequence = [];
      updateGatePuzzleDisplay();
      document.getElementById("gate-puzzle-feedback").textContent = "The gate rejects the order. The sequence has been cleared.";
      saveLevelOneProgress();
      return;
    }
    gate.sequence.push(offeringId);
    updateGatePuzzleDisplay();
    if (gate.sequence.length === gateSequenceOrder.length) {
      gatePuzzleOpen = false;
      document.getElementById("gate-puzzle-overlay").hidden = true;
      document.getElementById("gate-puzzle-feedback").textContent = "The Sun Gate stirs open.";
      beginGateOpening();
      refreshNearbyClue();
      return;
    }
    document.getElementById("gate-puzzle-feedback").textContent = "The offering is accepted. Choose the next relic.";
    saveLevelOneProgress();
  }

  function closeGatePuzzle() {
    if (!gatePuzzleOpen) return;
    gatePuzzleOpen = false;
    document.getElementById("gate-puzzle-overlay").hidden = true;
    refreshNearbyClue();
    if (!document.getElementById("interaction-prompt").hidden) {
      document.getElementById("interaction-prompt").focus({ preventScroll: true });
    } else {
      canvas.focus({ preventScroll: true });
    }
  }

  function returnToMainMenu() {
    document.getElementById("ending-cinematic").hidden = true;
    paused = false;
    openMainMenu();
  }

  function restartCurrentLevel() {
    loadLevelDefinition(currentLevelId, false);
    resetExpeditionFindings();
    hasStartedGame = true;
    gameStarted = true;
    gameOver = false;
    paused = false;
    document.querySelector(".game-shell").classList.add("is-playing-level");
    document.getElementById("gameover-overlay").hidden = true;
    saveLevelOneProgress();
    canvas.focus({ preventScroll: true });
  }

  function drawExplorer(ctx, time) {
    const stride = player.walkTime * 10;
    const speed = Math.abs(player.vx);
    const gait = Math.min(1, speed / 90);
    const legSwing = Math.sin(stride) * .48 * gait;
    const armSwing = Math.sin(stride + Math.PI) * .32 * gait;
    const idleBob = Math.sin(time / 570) * .65;
    const walkingBob = Math.abs(Math.sin(stride)) * 1.8;
    const bob = idleBob * (1 - gait) + walkingBob * gait;

    ctx.save();
    ctx.translate(player.x, player.y - bob);
    ctx.scale(player.facingX < 0 ? -1 : 1, 1);
    ctx.rotate(Math.max(-.08, Math.min(.08, player.vx / 2200)));

    ctx.fillStyle = "rgba(10, 14, 11, .55)";
    ctx.beginPath();
    ctx.ellipse(0, -1, 17, 5.2, 0, 0, Math.PI * 2);
    ctx.fill();

    const pack = ctx.createLinearGradient(-14, -58, 12, -30);
    pack.addColorStop(0, "#80633e");
    pack.addColorStop(.55, "#5b472f");
    pack.addColorStop(1, "#382f25");
    ctx.fillStyle = pack;
    ctx.beginPath();
    ctx.moveTo(-12, -54); ctx.quadraticCurveTo(-16, -55, -16, -48);
    ctx.lineTo(-15, -34); ctx.quadraticCurveTo(-14, -30, -9, -31);
    ctx.lineTo(10, -33); ctx.lineTo(11, -51);
    ctx.quadraticCurveTo(3, -58, -12, -54); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(213, 174, 106, .72)";
    ctx.lineWidth = 1.4; ctx.stroke();
    ctx.fillStyle = "#9d8050";
    ctx.beginPath();
    ctx.moveTo(-12, -54); ctx.quadraticCurveTo(-8, -61, 2, -59);
    ctx.quadraticCurveTo(10, -58, 11, -52);
    ctx.lineTo(7, -48); ctx.lineTo(-10, -49); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(29, 28, 22, .7)";
    ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#b49158";
    ctx.fillRect(-6, -45, 8, 7);
    ctx.fillStyle = "#51402b";
    ctx.fillRect(-4, -44, 4, 5);

    ctx.strokeStyle = "#453728";
    ctx.lineWidth = 5.6;
    ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-6, -21); ctx.lineTo(-7 + Math.sin(legSwing) * 7, -7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -21); ctx.lineTo(7 - Math.sin(legSwing) * 7, -7); ctx.stroke();
    ctx.strokeStyle = "#a07b4f";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-6, -23); ctx.lineTo(-7 + Math.sin(legSwing) * 7, -10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(6, -23); ctx.lineTo(7 - Math.sin(legSwing) * 7, -10); ctx.stroke();
    ctx.fillStyle = "#292820";
    ctx.beginPath();
    ctx.ellipse(-7 + Math.sin(legSwing) * 7, -5, 6, 3.2, -.12, 0, Math.PI * 2);
    ctx.ellipse(7 - Math.sin(legSwing) * 7, -5, 6, 3.2, .12, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#9b754b";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-10, -43); ctx.quadraticCurveTo(-16, -35, -13 + Math.sin(armSwing) * 6, -27);
    ctx.moveTo(10, -43); ctx.quadraticCurveTo(16, -35, 13 - Math.sin(armSwing) * 6, -27);
    ctx.stroke();
    ctx.strokeStyle = "#ddc28a";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-11, -35); ctx.lineTo(-15 + Math.sin(armSwing) * 6, -32);
    ctx.moveTo(11, -35); ctx.lineTo(15 - Math.sin(armSwing) * 6, -32);
    ctx.stroke();

    const coat = ctx.createLinearGradient(-12, -46, 12, -23);
    coat.addColorStop(0, "#ad8757");
    coat.addColorStop(.48, "#806341");
    coat.addColorStop(1, "#574831");
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-10, -45); ctx.lineTo(-7, -48); ctx.lineTo(7, -48);
    ctx.lineTo(11, -43); ctx.lineTo(10, -27); ctx.lineTo(6, -23);
    ctx.lineTo(-7, -23); ctx.lineTo(-11, -28); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(35, 31, 24, .72)";
    ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = "rgba(224, 193, 139, .62)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(-5, -45); ctx.lineTo(-3, -28);
    ctx.moveTo(5, -45); ctx.lineTo(4, -29);
    ctx.stroke();
    ctx.fillStyle = "#d1ad6e";
    ctx.fillRect(-2, -37, 4, 2.5);
    ctx.fillStyle = "rgba(47, 42, 30, .65)";
    ctx.fillRect(-5, -32, 4, 4);
    ctx.fillRect(2, -32, 4, 4);

    const head = ctx.createRadialGradient(-2, -58, 1, 0, -55, 10);
    head.addColorStop(0, "#dbb88b");
    head.addColorStop(1, "#79563a");
    ctx.fillStyle = head;
    ctx.beginPath(); ctx.ellipse(0, -56, 7.5, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#493729";
    ctx.beginPath();
    ctx.moveTo(-8, -58); ctx.quadraticCurveTo(-7, -68, 0, -68);
    ctx.quadraticCurveTo(8, -68, 8, -58); ctx.lineTo(5, -61);
    ctx.lineTo(-5, -61); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#b18d59";
    ctx.beginPath();
    ctx.ellipse(0, -61, 13, 2.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(36, 31, 24, .75)";
    ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = "#c2a16b";
    ctx.fillRect(-4, -63, 8, 1.5);
    ctx.restore();
  }

  function resolveCircleAgainstRect(rect) {
    const closestX = Math.max(rect.left, Math.min(player.x, rect.right));
    const closestY = Math.max(rect.top, Math.min(player.y, rect.bottom));
    let dx = player.x - closestX;
    let dy = player.y - closestY;
    const distance = Math.hypot(dx, dy);
    if (distance >= playerRadius) return false;

    if (distance < .001) {
      const edges = [
        { distance: player.x - rect.left, x: -1, y: 0 },
        { distance: rect.right - player.x, x: 1, y: 0 },
        { distance: player.y - rect.top, x: 0, y: -1 },
        { distance: rect.bottom - player.y, x: 0, y: 1 }
      ];
      const edge = edges.reduce((nearest, current) => current.distance < nearest.distance ? current : nearest);
      player.x += edge.x * (edge.distance + playerRadius);
      player.y += edge.y * (edge.distance + playerRadius);
      return true;
    }

    const overlap = playerRadius - distance;
    player.x += dx / distance * overlap;
    player.y += dy / distance * overlap;
    return true;
  }

  function resolveCircleAgainstCircle(obstacle) {
    let dx = player.x - obstacle.x;
    let dy = player.y - obstacle.y;
    const distance = Math.hypot(dx, dy);
    const minimumDistance = playerRadius + obstacle.radius;
    if (distance >= minimumDistance) return false;
    if (distance < .001) {
      dx = 1;
      dy = 0;
    }
    const directionLength = Math.hypot(dx, dy);
    const overlap = minimumDistance - distance;
    player.x += dx / directionLength * overlap;
    player.y += dy / directionLength * overlap;
    return true;
  }

  function resolveCircleAgainstPolygon(polygon) {
    let closestX = 0;
    let closestY = 0;
    let closestDistanceSquared = Infinity;
    let inside = false;

    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      const a = polygon[j];
      const b = polygon[i];
      const edgeX = b.x - a.x;
      const edgeY = b.y - a.y;
      const edgeLengthSquared = edgeX * edgeX + edgeY * edgeY;
      const projection = Math.max(0, Math.min(1, ((player.x - a.x) * edgeX + (player.y - a.y) * edgeY) / edgeLengthSquared));
      const pointX = a.x + projection * edgeX;
      const pointY = a.y + projection * edgeY;
      const distanceX = player.x - pointX;
      const distanceY = player.y - pointY;
      const distanceSquared = distanceX * distanceX + distanceY * distanceY;
      if (distanceSquared < closestDistanceSquared) {
        closestDistanceSquared = distanceSquared;
        closestX = pointX;
        closestY = pointY;
      }

      if ((a.y > player.y) !== (b.y > player.y)
        && player.x < (b.x - a.x) * (player.y - a.y) / (b.y - a.y) + a.x) {
        inside = !inside;
      }
    }

    const distance = Math.sqrt(closestDistanceSquared);
    if (!inside && distance >= playerRadius) return false;

    let dx = inside ? closestX - player.x : player.x - closestX;
    let dy = inside ? closestY - player.y : player.y - closestY;
    let directionLength = Math.hypot(dx, dy);
    if (directionLength < .001) {
      const center = polygon.reduce((sum, point) => ({ x: sum.x + point.x, y: sum.y + point.y }), { x: 0, y: 0 });
      dx = closestX - center.x / polygon.length;
      dy = closestY - center.y / polygon.length;
      directionLength = Math.hypot(dx, dy) || 1;
    }
    const correction = inside ? distance + playerRadius : playerRadius - distance;
    player.x += dx / directionLength * correction;
    player.y += dy / directionLength * correction;
    return true;
  }

  function resolvePlayerCollisions() {
    let collided = false;
    lastCollisionWasPlatform = false;
    for (let pass = 0; pass < 3; pass++) {
      let passCollided = false;
      let platformHit = false;
      collisionRects.forEach((rect) => { passCollided = resolveCircleAgainstRect(rect) || passCollided; });
      collisionCircles.forEach((obstacle) => { passCollided = resolveCircleAgainstCircle(obstacle) || passCollided; });
      collisionPolygons.forEach((polygon) => { passCollided = resolveCircleAgainstPolygon(polygon) || passCollided; });
      if (currentLevelId === 1) {
        platforms.forEach((platform) => {
          if (player.z >= platform.elevation - 1 || player.platformId === platform.id) return;
          if (resolveCircleAgainstRect(getPlatformFootprint(platform))) {
            passCollided = true;
            platformHit = true;
          }
        });
      }
      if (currentLevelId === 1 && !gate.opened) {
        const scale = getSceneScale(width, height);
        const centerX = width * .57;
        const templeY = height * .25;
        const gateBarrier = {
          left: centerX - 76 * scale,
          top: templeY + 98 * scale,
          right: centerX + 76 * scale,
          bottom: templeY + 350 * scale
        };
        passCollided = resolveCircleAgainstRect(gateBarrier) || passCollided;
      }
      lastCollisionWasPlatform = lastCollisionWasPlatform || platformHit;
      collided = collided || passCollided;
      if (!passCollided) break;
    }
    return collided;
  }

  function movePlayerAxis(axis, distance) {
    if (Math.abs(distance) < .001) return false;
    const stepLimit = Math.max(2, playerRadius * .45);
    const steps = Math.ceil(Math.abs(distance) / stepLimit);
    const step = distance / steps;

    for (let index = 0; index < steps; index++) {
      if (axis === "x") player.x += step;
      else player.y += step;
      updatePlayerRadius();
      if (resolvePlayerCollisions()) return true;
    }
    return false;
  }

  function platformCollapseDelay() {
    return currentLevelId === 2 ? 2 : 1.15;
  }

  function updateWorldMotion(dt, time) {
    platforms.forEach((entry) => {
      const previousX = entry.currentX;
      const previousY = entry.y;
      entry.previousY = previousY;
      if (!entry.motion) return;
      const phase = time / 1000 * entry.motion.speed + entry.motion.phase;
      const offset = Math.sin(phase) * entry.motion.amplitude;
      entry.currentX = entry.baseX + (entry.motion.axis === "x" ? offset : 0);
      entry.y = entry.baseY + (entry.motion.axis === "y" ? offset : 0);
      if (player.grounded && player.platformId === entry.id) {
        player.x += entry.currentX - previousX;
        player.y += entry.y - previousY;
      }
    });

    hazards.forEach((hazard) => {
      const phase = time / 1000 * hazard.speed + hazard.phase;
      const offset = Math.sin(phase) * hazard.amplitude;
      hazard.currentX = hazard.x + (hazard.axis === "x" ? offset : 0);
      hazard.currentY = hazard.y + (hazard.axis === "y" ? offset : 0);
    });

    const support = platforms.find((entry) => entry.id === player.platformId);
    if (currentLevelId === 2) {
      platforms.forEach((entry) => {
        if (entry.type === "crumbling" && (!player.grounded || player.platformId !== entry.id)) {
          entry.collapseTimer = 0;
        }
      });
    }
    if (support && support.type === "crumbling" && player.grounded) {
      support.collapseTimer += dt;
      if (support.collapseTimer >= platformCollapseDelay()) {
        support.hiddenUntil = time + 1800;
        support.collapseTimer = 0;
        player.grounded = false;
        player.platformId = null;
        player.verticalVelocity = 20;
      }
    }
    platforms.forEach((entry) => {
      if (entry.hiddenUntil && entry.hiddenUntil <= time) entry.hiddenUntil = 0;
    });
  }

  function platformSupportsPlayer(entry, x) {
    return getPlatformSegments(entry).some((segment) => (
      x + PLAYER_HITBOX_WIDTH / 2 > segment.left && x - PLAYER_HITBOX_WIDTH / 2 < segment.right
    ));
  }

  function resolvePlatformSideMovement(startX, requestedX, time) {
    const direction = Math.sign(requestedX - startX);
    if (!direction) return requestedX;

    const halfPlayerWidth = PLAYER_HITBOX_WIDTH / 2;
    const playerTop = player.y - PLAYER_HITBOX_HEIGHT;
    let resolvedX = requestedX;
    platforms.forEach((entry) => {
      if (entry.hiddenUntil > time) return;
      const footprint = getPlatformFootprint(entry);
      if (player.y <= footprint.top || playerTop >= footprint.bottom) return;

      getPlatformSegments(entry).forEach((segment) => {
        const overlapsAtStart = startX + halfPlayerWidth > segment.left
          && startX - halfPlayerWidth < segment.right;
        if (overlapsAtStart) {
          const leftLimit = segment.left - halfPlayerWidth;
          const rightLimit = segment.right + halfPlayerWidth;
          resolvedX = Math.abs(startX - leftLimit) <= Math.abs(rightLimit - startX)
            ? leftLimit : rightLimit;
        } else if (direction > 0 && startX + halfPlayerWidth <= segment.left
          && resolvedX + halfPlayerWidth > segment.left) {
          resolvedX = Math.min(resolvedX, segment.left - halfPlayerWidth);
        } else if (direction < 0 && startX - halfPlayerWidth >= segment.right
          && resolvedX - halfPlayerWidth < segment.right) {
          resolvedX = Math.max(resolvedX, segment.right + halfPlayerWidth);
        }
      });
    });
    return resolvedX;
  }

  function activateCheckpoint(entry) {
    if (!entry.checkpoint || checkpoint.platformId === entry.id) return;
    checkpoint.platformId = entry.id;
    checkpoint.x = Math.max(entry.currentX + 20, Math.min(entry.currentX + entry.width - 20, player.x));
    checkpoint.y = entry.y;
    const number = activeLevel.platforms.filter((platformEntry) => platformEntry.checkpoint
      && platformEntry.id !== platforms[0].id && platformEntry.baseX <= entry.baseX).length;
    checkpoint.label = entry.id === platforms[0].id ? "START" : `STONE ${number}`;
    updateCheckpointDisplay();
    setSaveStatus("CHECKPOINT REACHED", false);
    saveLevelOneProgress();
  }

  function updatePlayer(dt, time) {
    if (!isMovementInputEnabled()) {
      player.vx = 0;
      player.vy = 0;
      player.target = null;
      if (joystickPointerId !== null) {
        joystickSuppressed = true;
        joystickAxis = 0;
        resetJoystickVisual();
      }
      if (gameStarted && !gameOver) refreshNearbyClue();
      return;
    }

    const previousX = player.x;
    const previousY = player.y;
    updateWorldMotion(dt, time);

    const right = pressedKeys.has("d") || pressedKeys.has("arrowright");
    const left = pressedKeys.has("a") || pressedKeys.has("arrowleft");
    let direction = joystickAxis || Number(right) - Number(left);
    if (direction) {
      player.target = null;
    } else if (player.target) {
      const distance = player.target.x - player.x;
      if (Math.abs(distance) < 12) player.target = null;
      else direction = Math.sign(distance);
    }

    const speed = activeLevel.speed;
    const easing = 1 - Math.exp(-11 * dt);
    player.vx += ((direction * speed) - player.vx) * (direction ? easing : 1 - Math.exp(-15 * dt));
    if (!direction && Math.abs(player.vx) < 4) player.vx = 0;
    if (direction) player.facingX = direction;

    if (player.jumpRequested && player.grounded) {
      player.verticalVelocity = -activeLevel.jump;
      player.grounded = false;
      player.platformId = null;
    }
    player.jumpRequested = false;

    const oldX = player.x;
    const requestedX = Math.max(PLAYER_HITBOX_WIDTH / 2, Math.min(activeLevel.worldWidth - PLAYER_HITBOX_WIDTH / 2, player.x + player.vx * dt));
    const nextX = resolvePlatformSideMovement(oldX, requestedX, time);
    if (Math.abs(nextX - requestedX) > .001) player.vx = 0;
    const gateBarrierHit = !gate.opened
      && nextX + PLAYER_HITBOX_WIDTH / 2 > gate.x - 42
      && nextX - PLAYER_HITBOX_WIDTH / 2 < gate.x + 42
      && player.y > gate.y
      && player.y - PLAYER_HITBOX_HEIGHT < gate.y + 180;
    player.x = gateBarrierHit ? oldX : nextX;
    if (gateBarrierHit) {
      player.vx = 0;
      player.target = null;
    }

    if (player.grounded) {
      const standingOn = platforms.find((entry) => entry.id === player.platformId);
      if (!standingOn || standingOn.hiddenUntil > time || !platformSupportsPlayer(standingOn, player.x)) {
        player.grounded = false;
        player.platformId = null;
      }
    }

    const oldFootY = player.y;
    player.verticalVelocity += GRAVITY * dt;
    let nextY = player.y + player.verticalVelocity * dt;
    let landing = null;
    if (player.verticalVelocity >= 0) {
      platforms.forEach((entry) => {
        const wasStandingOnPlatform = player.grounded && player.platformId === entry.id;
        const previousPlatformY = entry.previousY === undefined ? entry.y : entry.previousY;
        const crossedTop = wasStandingOnPlatform
          ? entry.y >= oldFootY - 1 && entry.y <= nextY
          : previousPlatformY >= oldFootY - 1 && entry.y <= nextY;
        if (entry.hiddenUntil > time || !crossedTop) return;
        if (!platformSupportsPlayer(entry, player.x)) return;
        if (!landing || entry.y < landing.y) landing = entry;
      });
      if (landing) {
        nextY = landing.y;
        player.verticalVelocity = 0;
        player.grounded = true;
        player.platformId = landing.id;
        activateCheckpoint(landing);
      }
    }
    platforms.forEach((entry) => {
      if (entry.hiddenUntil > time || !platformSupportsPlayer(entry, player.x)) return;
      if (player.platformId && entry.id === player.platformId) return;
      const platformBottom = getPlatformFootprint(entry).bottom;
      const previousPlatformBottom = platformBottom + (entry.previousY === undefined ? 0 : entry.previousY - entry.y);
      const previousHead = oldFootY - PLAYER_HITBOX_HEIGHT;
      const nextHead = nextY - PLAYER_HITBOX_HEIGHT;
      const platformMovesDown = platformBottom > previousPlatformBottom;
      if ((player.verticalVelocity < 0 || platformMovesDown)
        && previousHead > previousPlatformBottom && nextHead <= platformBottom) {
        nextY = platformBottom + PLAYER_HITBOX_HEIGHT;
        player.verticalVelocity = Math.max(0, player.verticalVelocity);
      }
    });
    player.y = Math.max(-PLAYER_HEIGHT, nextY);

    damageCooldown = Math.max(0, damageCooldown - dt);
    if (player.y > BASE_HEIGHT + 105) {
      loseHeartAndRespawn("A dangerous drop");
    } else {
      takeDamage();
    }

    if (Math.abs(player.vx) > 8) player.walkTime += dt * Math.min(1, Math.abs(player.vx) / speed);
    const targetCameraX = Math.max(BASE_WIDTH / 2, Math.min(activeLevel.worldWidth - BASE_WIDTH / 2, player.x));
    const targetCameraY = Math.max(270, Math.min(455, player.y - 100));
    camera.x += (targetCameraX - camera.x) * (1 - Math.exp(-4.4 * dt));
    camera.y += (targetCameraY - camera.y) * (1 - Math.exp(-3.8 * dt));
    refreshNearbyClue();
    if (Math.abs(player.x - previousX) > .3 || Math.abs(player.y - previousY) > .3) scheduleLevelOneSave();
  }

  function drawMotes(ctx, dt, time) {
    ctx.save();
    ctx.globalCompositeOperation = "screen";
    motes.forEach((mote) => {
      mote.y -= mote.drift * dt;
      mote.x += Math.sin(time / 950 + mote.phase) * dt * 5;
      if (mote.y < -10) {
        mote.y = height + 10;
        mote.x = Math.random() * width;
      }
      const alpha = .2 + (Math.sin(time / 480 + mote.phase) + 1) * .25;
      ctx.fillStyle = `rgba(245, 208, 126, ${alpha})`;
      ctx.beginPath();
      ctx.arc(mote.x, mote.y, mote.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function render(time) {
    const dt = Math.min((time - lastTime) / 1000 || 0, .05);
    lastTime = time;
    updatePlayer(dt, time);
    updateGateAnimation(time);
    updateEndingCinematic(time);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.clearRect(0, 0, width, height);
    if (endingCinematic && endingCinematic.elapsed >= ENDING_REVEAL_START_MS) {
      drawEndingLandscape(context, time);
      window.requestAnimationFrame(render);
      return;
    }
    context.save();
    let scaleX = width / BASE_WIDTH;
    let scaleY = height / BASE_HEIGHT;
    if (mobileLandscape.matches) {
      scaleX = height / BASE_HEIGHT;
      scaleY = scaleX;
    }
    context.translate(width / 2 - camera.x * scaleX * camera.zoom, height / 2 - camera.y * scaleY * camera.zoom);
    context.scale(scaleX * camera.zoom, scaleY * camera.zoom);
    drawAdventureBackdrop(context, time);
    drawWorldPlatforms(context, time);
    drawMovingHazards(context, time);
    drawAncientGate(context);
    drawClueSymbols(context, time);
    drawArtifacts(context, time);
    drawExplorer(context, time);
    drawPickupEffects(context, time);
    context.restore();
    drawMotes(context, dt, time);
    window.requestAnimationFrame(render);
  }

  const movementKeys = new Map([
    ["KeyA", "a"], ["KeyD", "d"], ["ArrowLeft", "arrowleft"], ["ArrowRight", "arrowright"]
  ]);
  const movementKeyAliases = new Map([
    ["a", "a"], ["d", "d"], ["arrowleft", "arrowleft"], ["arrowright", "arrowright"]
  ]);
  function getMovementKey(event) {
    return movementKeys.get(event.code) || movementKeyAliases.get(event.key.toLowerCase());
  }

  const movementJoystick = document.getElementById("movement-joystick");
  const movementJoystickKnob = document.getElementById("movement-joystick-knob");

  function resetJoystickVisual() {
    movementJoystick.style.setProperty("--stick-x", "0px");
    movementJoystick.style.setProperty("--stick-y", "0px");
    movementJoystick.classList.remove("is-active");
  }

  function updateJoystickFromPointer(event) {
    if (event.pointerId !== joystickPointerId) return;
    event.preventDefault();
    event.stopPropagation();
    if (!isMovementInputEnabled()) {
      joystickSuppressed = true;
      joystickAxis = 0;
      resetJoystickVisual();
      return;
    }
    if (joystickSuppressed) return;

    const bounds = movementJoystick.getBoundingClientRect();
    const maxOffset = Math.max(1, bounds.width / 2 - movementJoystickKnob.offsetWidth / 2 - 2);
    let offsetX = event.clientX - (bounds.left + bounds.width / 2);
    let offsetY = event.clientY - (bounds.top + bounds.height / 2);
    const distance = Math.hypot(offsetX, offsetY);
    if (distance > maxOffset) {
      const ratio = maxOffset / distance;
      offsetX *= ratio;
      offsetY *= ratio;
    }

    const rawAxis = offsetX / maxOffset;
    const deadZone = .16;
    joystickAxis = Math.abs(rawAxis) <= deadZone
      ? 0
      : Math.sign(rawAxis) * (Math.abs(rawAxis) - deadZone) / (1 - deadZone);
    movementJoystick.style.setProperty("--stick-x", `${offsetX}px`);
    movementJoystick.style.setProperty("--stick-y", `${offsetY}px`);
    movementJoystick.classList.toggle("is-active", joystickAxis !== 0);
  }

  function releaseJoystick(event) {
    if (event) {
      if (event.pointerId !== joystickPointerId) return;
      event.preventDefault();
      event.stopPropagation();
    }
    const pointerId = joystickPointerId;
    joystickPointerId = null;
    joystickAxis = 0;
    joystickSuppressed = false;
    resetJoystickVisual();
    if (pointerId !== null && movementJoystick.hasPointerCapture(pointerId)) {
      movementJoystick.releasePointerCapture(pointerId);
    }
  }

  function cancelJoystickInput() {
    releaseJoystick();
  }

  movementJoystick.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isMovementInputEnabled() || joystickPointerId !== null
      || event.pointerType === "mouse" && event.button !== 0) return;
    joystickPointerId = event.pointerId;
    joystickSuppressed = false;
    movementJoystick.setPointerCapture(event.pointerId);
    updateJoystickFromPointer(event);
  });
  movementJoystick.addEventListener("pointermove", updateJoystickFromPointer);
  movementJoystick.addEventListener("pointerup", releaseJoystick);
  movementJoystick.addEventListener("pointercancel", releaseJoystick);
  movementJoystick.addEventListener("lostpointercapture", releaseJoystick);

  const interactionPrompt = document.getElementById("interaction-prompt");
  const clueOverlay = document.getElementById("clue-overlay");
  const levelManager = document.getElementById("level-manager");
  const levelManagerToggle = document.getElementById("level-manager-toggle");
  const pauseOverlay = document.getElementById("pause-overlay");
  const settingsOverlay = document.getElementById("settings-overlay");
  const gatePuzzleOverlay = document.getElementById("gate-puzzle-overlay");
  const journalOverlay = document.getElementById("journal-overlay");
  interactionPrompt.addEventListener("click", () => {
    if (nearbyGate) interactWithGate();
    else if (nearbyArtifact) openRelicInspection(nearbyArtifact);
    else openClue(nearbyClue);
  });
  document.getElementById("clue-close").addEventListener("click", closeClue);
  document.getElementById("clue-dismiss").addEventListener("click", closeClue);
  levelManagerToggle.addEventListener("click", openLevelManager);
  document.getElementById("level-manager-close").addEventListener("click", () => closeLevelManager(true));
  document.getElementById("main-menu-home-button").addEventListener("click", openMainMenu);
  document.getElementById("menu-start-game").addEventListener("click", handleStartButton);
  document.getElementById("menu-open-levels").addEventListener("click", showMenuLevelSelection);
  document.getElementById("menu-level-back").addEventListener("click", showMenuHome);
  document.getElementById("menu-start-level").addEventListener("click", startNewExpedition);
  document.getElementById("intro-enter").addEventListener("click", beginGame);
  document.getElementById("intro-back").addEventListener("click", () => {
    resetIntroductionSequence();
    document.getElementById("intro-overlay").hidden = true;
    document.querySelector(".game-shell").classList.remove("is-playing-level");
    document.getElementById("main-menu-overlay").hidden = false;
    document.getElementById("menu-start-game").focus({ preventScroll: true });
  });
  document.getElementById("pause-button").addEventListener("click", openPauseMenu);
  document.getElementById("pause-resume").addEventListener("click", resumeGame);
  document.getElementById("pause-settings").addEventListener("click", openSettings);
  document.getElementById("settings-close").addEventListener("click", closeSettings);
  document.getElementById("settings-done").addEventListener("click", closeSettings);
  document.getElementById("reduced-game-motion").addEventListener("change", (event) => {
    settings.reduceMotion = event.currentTarget.checked;
    saveLevelOneProgress();
  });
  document.getElementById("show-control-hints").addEventListener("change", (event) => {
    settings.showControlHints = event.currentTarget.checked;
    updateControlHints();
    saveLevelOneProgress();
  });
  document.getElementById("journal-button").addEventListener("click", openJournal);
  document.getElementById("journal-close").addEventListener("click", closeJournal);
  document.getElementById("jump-button").addEventListener("click", requestJump);
  document.getElementById("gate-puzzle-close").addEventListener("click", closeGatePuzzle);
  document.querySelectorAll("[data-offering]").forEach((button) => {
    button.addEventListener("click", () => chooseGateOffering(button.dataset.offering));
  });
  document.getElementById("ending-play-again").addEventListener("click", playAgainFromBeginning);
  document.getElementById("ending-main-menu").addEventListener("click", returnToMainMenu);
  document.getElementById("relic-inspection-close").addEventListener("click", closeRelicInspection);
  document.getElementById("relic-inspection-leave").addEventListener("click", closeRelicInspection);
  document.getElementById("relic-collect").addEventListener("click", () => collectNearbyArtifacts(performance.now()));
  document.getElementById("gameover-restart").addEventListener("click", restartCurrentLevel);
  document.getElementById("gameover-menu").addEventListener("click", openMainMenu);
  document.getElementById("relic-inspection-overlay").addEventListener("click", (event) => {
    if (event.target === document.getElementById("relic-inspection-overlay")) closeRelicInspection();
  });
  clueOverlay.addEventListener("click", (event) => {
    if (event.target === clueOverlay) closeClue();
  });
  levelManager.addEventListener("click", (event) => {
    if (event.target === levelManager) closeLevelManager(true);
  });
  pauseOverlay.addEventListener("click", (event) => {
    if (event.target === pauseOverlay) resumeGame();
  });
  settingsOverlay.addEventListener("click", (event) => {
    if (event.target === settingsOverlay) closeSettings();
  });
  gatePuzzleOverlay.addEventListener("click", (event) => {
    if (event.target === gatePuzzleOverlay) closeGatePuzzle();
  });
  journalOverlay.addEventListener("click", (event) => {
    if (event.target === journalOverlay) closeJournal();
  });
  updateLevelManagerButton();
  renderLevelOptions("level-options", selectLevel);
  renderLevelOptions("menu-level-options", selectMenuLevel);
  restoreLevelOneProgress();
  updateInventoryDisplay();
  updateHealthDisplay();
  updateJournalButton();
  renderJournal();
  updateControlHints();
  if (savedProgressAvailable) document.getElementById("menu-start-game").textContent = "RESUME EXPEDITION";

  window.addEventListener("keydown", (event) => {
    const introOverlay = document.getElementById("intro-overlay");
    if (!introOverlay.hidden
      && introOverlay.classList.contains("is-skip-available")
      && !event.repeat
      && !["Alt", "Control", "Meta", "Shift"].includes(event.key)) {
      event.preventDefault();
      beginGame();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && levelManagerOpen) {
      event.preventDefault();
      closeLevelManager(true);
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && activeClue) {
      event.preventDefault();
      closeClue();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && activeArtifact) {
      event.preventDefault();
      closeRelicInspection();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && !settingsOverlay.hidden) {
      event.preventDefault();
      closeSettings();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && journalOpen) {
      event.preventDefault();
      closeJournal();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && gatePuzzleOpen) {
      event.preventDefault();
      closeGatePuzzle();
      return;
    }

    if ((event.code === "Escape" || event.key === "Escape") && paused) {
      event.preventDefault();
      resumeGame();
      return;
    }

    if (!gameStarted) {
      if ((event.code === "Escape" || event.key === "Escape")
        && !document.getElementById("menu-level-screen").hidden) {
        event.preventDefault();
        showMenuHome();
      }
      return;
    }

    if (levelManagerOpen || gameTransitioning) return;

    if ((event.code === "Escape" || event.key === "Escape")) {
      event.preventDefault();
      openPauseMenu();
      return;
    }

    if ((event.code === "Space" || event.key === " ") && !event.repeat) {
      event.preventDefault();
      requestJump();
      return;
    }
    if ((event.code === "ArrowUp" || event.code === "KeyW") && !event.repeat) {
      event.preventDefault();
      requestJump();
      return;
    }

    if ((event.code === "KeyE" || event.key.toLowerCase() === "e")
      && !event.repeat && !event.altKey && !event.ctrlKey && !event.metaKey) {
      if (nearbyGate && !activeClue && !activeArtifact) {
        event.preventDefault();
        interactWithGate();
      } else if (nearbyArtifact && !activeClue && !activeArtifact) {
        event.preventDefault();
        openRelicInspection(nearbyArtifact);
      } else if (nearbyClue && !activeClue && !activeArtifact) {
        event.preventDefault();
        openClue(nearbyClue);
      }
      return;
    }

    if (!isMovementInputEnabled()) return;
    const key = getMovementKey(event);
    if (key && !event.altKey && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      pressedKeys.add(key);
    }
  });
  window.addEventListener("keyup", (event) => {
    const key = getMovementKey(event);
    if (key) pressedKeys.delete(key);
  });
  window.addEventListener("blur", () => {
    pressedKeys.clear();
    cancelJoystickInput();
  });
  window.addEventListener("pagehide", () => {
    cancelJoystickInput();
    saveLevelOneProgress();
  });
  canvas.addEventListener("pointerdown", (event) => {
    if (!gameStarted || gameTransitioning || paused || activeClue || activeArtifact || journalOpen || gatePuzzleOpen || gameOver || endingCinematic) return;
    const bounds = canvas.getBoundingClientRect();
    const screenX = event.clientX - bounds.left;
    const walkable = getPlayerBounds();
    const scaleX = width / BASE_WIDTH;
    player.target = {
      x: Math.max(walkable.minX, Math.min(walkable.maxX, (screenX - width / 2) / scaleX + camera.x)),
      y: player.y
    };
  });
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => {
    cancelJoystickInput();
    resize();
  });
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  resize();
  window.requestAnimationFrame(render);
})();