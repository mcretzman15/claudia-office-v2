/**
 * Claudia's Virtual Office v1.1
 * Pure HTML/CSS/JS Isometric Office
 */

// Configuration
const CONFIG = {
  watcherUrl: 'http://localhost:3001',
  pollInterval: 3000,
  gridSize: 64,
  buildings: {
    stormbreaker: { x: 100, y: 150, name: 'Stormbreaker Digital', color: '#4a90d9' },
    textevidence: { x: 580, y: 150, name: 'TextEvidence', color: '#7cb342' }
  },
  center: { x: 350, y: 300 }
};

// State
let state = {
  room: 'IDLE',
  activity: 'idle',
  task: 'Waiting for work...',
  progress: 0,
  connected: false,
  claudiaPos: { ...CONFIG.center },
  targetBuilding: null
};

// DOM Elements
const elements = {};

// Initialize
document.addEventListener('DOMContentLoaded', () => {
  cacheElements();
  setupGround();
  setupPaths();
  setupBuildings();
  setupClaudia();
  startClock();
  startPolling();
  setupAnimations();
  
  // Hide loading screen
  setTimeout(() => {
    document.getElementById('loading-screen').classList.add('hidden');
  }, 2000);
});

function cacheElements() {
  elements.claudia = document.getElementById('claudia');
  elements.claudiaSpeech = document.getElementById('claudia-speech');
  elements.connectionStatus = document.getElementById('connection-status');
  elements.buildingPanel = document.getElementById('building-panel');
  elements.panelTitle = document.getElementById('panel-title');
  elements.panelStats = document.getElementById('panel-stats');
  elements.panelTasks = document.getElementById('panel-tasks');
  elements.closePanel = document.getElementById('close-panel');
  elements.clock = document.getElementById('clock');
  elements.groundLayer = document.getElementById('ground-layer');
  elements.pathLayer = document.getElementById('path-layer');
}

function setupGround() {
  // Create isometric ground tiles
  const rows = 10;
  const cols = 12;
  
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const tile = document.createElement('div');
      tile.className = 'ground-tile';
      tile.style.left = `${col * CONFIG.gridSize}px`;
      tile.style.top = `${row * CONFIG.gridSize}px`;
      elements.groundLayer.appendChild(tile);
    }
  }
}

function setupPaths() {
  // Create paths between buildings and center
  const paths = [
    // Path to Stormbreaker
    { x: 160, y: 210 }, { x: 200, y: 250 }, { x: 250, y: 280 },
    { x: 300, y: 300 }, { x: 350, y: 300 },
    // Path to TextEvidence
    { x: 520, y: 210 }, { x: 480, y: 250 }, { x: 450, y: 280 },
    { x: 400, y: 300 }
  ];
  
  paths.forEach(pos => {
    const tile = document.createElement('div');
    tile.className = 'ground-tile path-tile';
    tile.style.left = `${pos.x}px`;
    tile.style.top = `${pos.y}px`;
    elements.pathLayer.appendChild(tile);
  });
}

function setupBuildings() {
  const stormbreakerBtn = document.getElementById('stormbreaker-building');
  const textevidenceBtn = document.getElementById('textevidence-building');
  
  stormbreakerBtn.addEventListener('click', () => {
    moveClaudiaTo('stormbreaker');
    showBuildingPanel('stormbreaker');
  });
  
  textevidenceBtn.addEventListener('click', () => {
    moveClaudiaTo('textevidence');
    showBuildingPanel('textevidence');
  });
  
  elements.closePanel.addEventListener('click', hideBuildingPanel);
}

function setupClaudia() {
  updateClaudiaPosition();
}

function startClock() {
  function updateClock() {
    const now = new Date();
    elements.clock.textContent = now.toLocaleTimeString();
  }
  updateClock();
  setInterval(updateClock, 1000);
}

// File Watcher Connection
async function pollWatcher() {
  try {
    const response = await fetch(`${CONFIG.watcherUrl}/api/status`, {
      method: 'GET',
      headers: { 'Accept': 'application/json' },
      signal: AbortSignal.timeout(2000)
    });
    
    if (response.ok) {
      const data = await response.json();
      updateState(data);
      state.connected = true;
      elements.connectionStatus.innerHTML = '🟢 Connected';
    } else {
      throw new Error('Watcher error');
    }
  } catch (error) {
    state.connected = false;
    elements.connectionStatus.innerHTML = '🟡 Offline - Run watcher locally';
  }
}

function startPolling() {
  pollWatcher();
  setInterval(pollWatcher, CONFIG.pollInterval);
}

function updateState(newState) {
  const oldRoom = state.room;
  const oldActivity = state.activity;
  
  state = { ...state, ...newState };
  
  // Move Claudia if room changed
  if (state.room !== oldRoom && state.room !== 'IDLE') {
    moveClaudiaTo(state.room.toLowerCase());
  }
  
  // Update animation if activity changed
  if (state.activity !== oldActivity) {
    updateClaudiaAnimation();
  }
  
  // Update speech bubble
  if (state.task) {
    elements.claudiaSpeech.textContent = state.task;
  }
}

// Character Movement
function moveClaudiaTo(destination) {
  const building = CONFIG.buildings[destination];
  if (!building) return;
  
  state.targetBuilding = destination;
  
  // Calculate path (simple: go to center first, then to building)
  const path = [
    CONFIG.center,
    { x: building.x, y: building.y + 80 } // Position in front of building
  ];
  
  animateAlongPath(path, () => {
    state.room = destination.toUpperCase();
  });
}

function animateAlongPath(path, onComplete) {
  let step = 0;
  
  function nextStep() {
    if (step >= path.length) {
      if (onComplete) onComplete();
      return;
    }
    
    const target = path[step];
    state.claudiaPos = target;
    updateClaudiaPosition();
    step++;
    
    setTimeout(nextStep, 500);
  }
  
  // Add walking animation
  elements.claudia.classList.add('walking');
  nextStep();
  
  // Remove walking animation when done
  setTimeout(() => {
    elements.claudia.classList.remove('walking');
  }, path.length * 500);
}

function updateClaudiaPosition() {
  elements.claudia.style.left = `${state.claudiaPos.x}px`;
  elements.claudia.style.top = `${state.claudiaPos.y}px`;
}

function updateClaudiaAnimation() {
  // Remove all animation classes
  elements.claudia.classList.remove('idle', 'walking', 'typing', 'celebrating');
  
  // Add appropriate class
  switch (state.activity) {
    case 'coding':
    case 'writing':
      elements.claudia.classList.add('typing');
      break;
    case 'commit':
      elements.claudia.classList.add('celebrating');
      setTimeout(() => {
        elements.claudia.classList.remove('celebrating');
        elements.claudia.classList.add('idle');
      }, 3000);
      break;
    case 'walking':
      elements.claudia.classList.add('walking');
      break;
    default:
      elements.claudia.classList.add('idle');
  }
}

// Building Panels
function showBuildingPanel(buildingId) {
  const building = CONFIG.buildings[buildingId];
  if (!building) return;
  
  elements.panelTitle.textContent = building.name;
  elements.panelTitle.style.color = building.color;
  
  // Generate panel content based on current state
  const stats = `
    <div style="margin-bottom: 15px;">
      <strong>Status:</strong> ${state.room === buildingId.toUpperCase() ? '🟢 Active' : '⚪ Idle'}<br>
      <strong>Activity:</strong> ${state.activity}<br>
      <strong>Progress:</strong> ${state.progress}%<br>
      <strong>Files Modified:</strong> ${state.stats?.filesModified || 0}
    </div>
  `;
  
  const tasks = state.room === buildingId.toUpperCase() && state.task
    ? `<div style="border-top: 2px solid ${building.color}; padding-top: 10px;">
        <strong>Current Task:</strong><br>
        ${state.task}
       </div>`
    : '<div style="color: #888;">No active tasks</div>';
  
  elements.panelStats.innerHTML = stats;
  elements.panelTasks.innerHTML = tasks;
  
  elements.buildingPanel.classList.remove('hidden');
}

function hideBuildingPanel() {
  elements.buildingPanel.classList.add('hidden');
}

// Idle Animations
function setupAnimations() {
  // Make Claudia blink occasionally
  setInterval(() => {
    if (Math.random() > 0.7) {
      const eyes = document.querySelectorAll('.eye');
      eyes.forEach(eye => {
        eye.style.transform = 'scaleY(0.1)';
        setTimeout(() => {
          eye.style.transform = 'scaleY(1)';
        }, 150);
      });
    }
  }, 2000);
  
  // Random speech bubble updates when idle
  setInterval(() => {
    if (state.activity === 'idle' && Math.random() > 0.8) {
      const idleMessages = [
        'Waiting for your next command...',
        'Ready to help!',
        'Monitoring workspace...',
        'What should we work on?',
        '☕ Coffee break...'
      ];
      elements.claudiaSpeech.textContent = idleMessages[Math.floor(Math.random() * idleMessages.length)];
    }
  }, 10000);
}

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
  switch(e.key) {
    case '1':
      moveClaudiaTo('stormbreaker');
      showBuildingPanel('stormbreaker');
      break;
    case '2':
      moveClaudiaTo('textevidence');
      showBuildingPanel('textevidence');
      break;
    case 'Escape':
      hideBuildingPanel();
      break;
  }
});

// Demo mode: Simulate file changes for testing
window.simulateFileChange = (room, filename) => {
  updateState({
    room: room.toUpperCase(),
    activity: 'coding',
    task: `Working on ${filename}`,
    progress: Math.floor(Math.random() * 100)
  });
};

// Export for testing
window.officeState = state;
window.officeConfig = CONFIG;