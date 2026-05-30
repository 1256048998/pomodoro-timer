const DURATIONS = { work: 25 * 60, short: 5 * 60, long: 15 * 60 };
const LONG_BREAK_EVERY = 4;
const RING_CIRC = 2 * Math.PI * 100;

const MODE_LABEL = { work: "工作", short: "短休息", long: "长休息" };
const NOTIFY_TITLE = {
  work: "专注开始",
  short: "短休息开始",
  long: "长休息开始",
};

let iconParkMod = null;
const ICON_CFG = {
  theme: "outline",
  strokeWidth: 3,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  fill: "currentColor",
};
const ICON_NAME_MAP = {
  play: ["PlayOne", "Play"],
  pause: ["PauseOne", "Pause"],
  refresh: ["Refresh"],
  "go-end": ["GoEnd"],
  plus: ["Plus"],
  "close-small": ["CloseSmall", "Close"],
  tomato: ["Tomato"],
  keyboard: ["Keyboard"],
};
const ICON_FALLBACK = {
  play: '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none"><path d="M15 6 39 24 15 42Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/></svg>',
  pause:
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none"><rect x="13" y="8" width="8" height="32" rx="2" fill="currentColor"/><rect x="27" y="8" width="8" height="32" rx="2" fill="currentColor"/></svg>',
  refresh:
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M42 8v12H30"/><path d="M6 40V28h12"/><path d="M39 16a18 18 0 0 0-32 3"/><path d="M9 32a18 18 0 0 0 32-3"/></svg>',
  "go-end":
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none"><path d="M8 8 30 24 8 40Z" fill="currentColor" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/><rect x="34" y="8" width="6" height="32" rx="2" fill="currentColor"/></svg>',
  plus: '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M24 8v32M8 24h32"/></svg>',
  "close-small":
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M14 14 34 34M14 34 34 14"/></svg>',
  tomato:
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"><path d="M24 12C13 12 6 19 6 28s7 14 18 14 18-5 18-14-7-16-18-16Z"/><path d="M24 12c0-4-2-6-5-6M24 12c0-4 2-6 5-6" stroke-linecap="round"/><path d="M16 22c2-3 6-4 8-4" stroke-width="2.5" stroke-linecap="round"/></svg>',
  keyboard:
    '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="12" width="40" height="24" rx="2"/><path d="M14 22h.02M22 22h.02M30 22h.02M34 22h.02M14 28h20"/></svg>',
};

function getIconSvg(name, size) {
  if (iconParkMod) {
    const candidates = ICON_NAME_MAP[name] || [];
    for (const exp of candidates) {
      const fn = iconParkMod[exp];
      if (typeof fn === "function") {
        try {
          return fn({ ...ICON_CFG, size });
        } catch (e) {}
      }
    }
  }
  return ICON_FALLBACK[name] || "";
}

function setIcon(slot, name) {
  if (name) slot.dataset.icon = name;
  const iconName = slot.dataset.icon;
  const size = parseInt(slot.dataset.size || "20", 10);
  slot.style.width = size + "px";
  slot.style.height = size + "px";
  const svg = getIconSvg(iconName, size);
  if (svg) slot.innerHTML = svg;
}

function applyAllIcons() {
  document.querySelectorAll("[data-icon]").forEach((slot) => setIcon(slot));
}

async function loadIconPark() {
  const sources = [
    "https://esm.sh/@icon-park/svg@1.4.2",
    "https://cdn.jsdelivr.net/npm/@icon-park/svg@1.4.2/+esm",
  ];
  for (const url of sources) {
    try {
      iconParkMod = await import(/* @vite-ignore */ url);
      applyAllIcons();
      return;
    } catch (e) {}
  }
}

const state = {
  mode: "work",
  remaining: DURATIONS.work,
  endAt: null,
  running: false,
  completedWorks: 0,
  currentTaskId: null,
  tasks: [],
  history: [],
};

const el = {
  time: document.getElementById("time"),
  roundInfo: document.getElementById("round-info"),
  ringFg: document.querySelector(".ring-fg"),
  btnStart: document.getElementById("btn-start"),
  btnReset: document.getElementById("btn-reset"),
  btnSkip: document.getElementById("btn-skip"),
  modeTabs: document.querySelectorAll(".mode-tab"),
  todayCount: document.getElementById("today-count"),
  todayTomatoes: document.getElementById("today-tomatoes"),
  taskForm: document.getElementById("task-form"),
  taskInput: document.getElementById("task-input"),
  taskList: document.getElementById("task-list"),
};

el.ringFg.style.strokeDasharray = String(RING_CIRC);

const STORAGE = {
  load() {
    try {
      const tasks = JSON.parse(localStorage.getItem("pomodoro.tasks") || "[]");
      const history = JSON.parse(
        localStorage.getItem("pomodoro.history") || "[]",
      );
      const currentTaskId = localStorage.getItem("pomodoro.currentTaskId");
      state.tasks = Array.isArray(tasks) ? tasks : [];
      state.history = Array.isArray(history) ? history : [];
      state.currentTaskId = currentTaskId || null;
    } catch (e) {
      state.tasks = [];
      state.history = [];
    }
  },
  saveTasks() {
    localStorage.setItem("pomodoro.tasks", JSON.stringify(state.tasks));
  },
  saveHistory() {
    localStorage.setItem("pomodoro.history", JSON.stringify(state.history));
  },
  saveCurrent() {
    if (state.currentTaskId) {
      localStorage.setItem("pomodoro.currentTaskId", state.currentTaskId);
    } else {
      localStorage.removeItem("pomodoro.currentTaskId");
    }
  },
};

let tickHandle = null;

function fmt(sec) {
  const s = Math.max(0, Math.round(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function todayKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function setStartBtn(state2) {
  const iconSlot = el.btnStart.querySelector(".btn-icon");
  const labelSlot = el.btnStart.querySelector(".btn-label");
  if (state2 === "running") {
    if (iconSlot) setIcon(iconSlot, "pause");
    if (labelSlot) labelSlot.textContent = "暂停";
  } else if (state2 === "paused") {
    if (iconSlot) setIcon(iconSlot, "play");
    if (labelSlot) labelSlot.textContent = "继续";
  } else {
    if (iconSlot) setIcon(iconSlot, "play");
    if (labelSlot) labelSlot.textContent = "开始";
  }
}

function setMode(mode, { autoStart = false } = {}) {
  state.mode = mode;
  state.remaining = DURATIONS[mode];
  state.endAt = null;
  state.running = false;
  clearInterval(tickHandle);
  tickHandle = null;
  setStartBtn("idle");
  document.body.classList.toggle("is-break", mode !== "work");
  el.modeTabs.forEach((tab) => {
    const active = tab.dataset.mode === mode;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", active ? "true" : "false");
  });
  render();
  if (autoStart) start();
}

function start() {
  if (state.running) return;
  state.running = true;
  state.endAt = Date.now() + state.remaining * 1000;
  setStartBtn("running");
  tickHandle = setInterval(tick, 250);
  if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function pause() {
  if (!state.running) return;
  state.remaining = Math.max(0, (state.endAt - Date.now()) / 1000);
  state.running = false;
  state.endAt = null;
  clearInterval(tickHandle);
  tickHandle = null;
  setStartBtn("paused");
  render();
}

function reset() {
  state.running = false;
  state.endAt = null;
  state.remaining = DURATIONS[state.mode];
  clearInterval(tickHandle);
  tickHandle = null;
  setStartBtn("idle");
  render();
}

function skip() {
  clearInterval(tickHandle);
  tickHandle = null;
  state.running = false;
  state.endAt = null;
  advance({ skipped: true });
}

function tick() {
  if (!state.running || state.endAt == null) return;
  const remaining = (state.endAt - Date.now()) / 1000;
  if (remaining <= 0) {
    state.remaining = 0;
    render();
    completeStage();
    return;
  }
  state.remaining = remaining;
  render();
}

function completeStage() {
  clearInterval(tickHandle);
  tickHandle = null;
  state.running = false;
  state.endAt = null;
  if (state.mode === "work") {
    state.completedWorks += 1;
    state.history.push({
      date: todayKey(),
      taskId: state.currentTaskId,
      at: Date.now(),
    });
    STORAGE.saveHistory();
    if (state.currentTaskId) {
      const t = state.tasks.find((x) => x.id === state.currentTaskId);
      if (t) {
        t.pomodoros = (t.pomodoros || 0) + 1;
        STORAGE.saveTasks();
      }
    }
  }
  playDing();
  advance({ skipped: false });
}

function advance({ skipped }) {
  let next;
  if (state.mode === "work") {
    next = state.completedWorks % LONG_BREAK_EVERY === 0 ? "long" : "short";
  } else {
    next = "work";
  }
  notify(next, skipped);
  setMode(next, { autoStart: !skipped });
}

function notify(nextMode, skipped) {
  if (skipped) return;
  if ("Notification" in window && Notification.permission === "granted") {
    try {
      new Notification(NOTIFY_TITLE[nextMode], {
        body:
          nextMode === "work"
            ? "休息结束，开始下一个番茄"
            : "做得好，休息一下吧",
        silent: true,
      });
    } catch (e) {}
  }
}

let audioCtx = null;
function playDing() {
  try {
    if (!audioCtx) {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      audioCtx = new Ctor();
    }
    const now = audioCtx.currentTime;
    [
      [880, 0, 0.18],
      [1320, 0.2, 0.22],
    ].forEach(([freq, offset, dur]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.3, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.05);
    });
  } catch (e) {}
}

function todayPomodoroCount() {
  const key = todayKey();
  return state.history.filter((h) => h.date === key).length;
}

function render() {
  const text = fmt(state.remaining);
  el.time.textContent = text;
  document.title = `${text} · ${MODE_LABEL[state.mode]}`;
  const total = DURATIONS[state.mode];
  const ratio = Math.max(0, Math.min(1, state.remaining / total));
  el.ringFg.style.strokeDashoffset = String(RING_CIRC * (1 - ratio));
  const todayN = todayPomodoroCount();
  el.todayCount.textContent = String(todayN);
  el.todayTomatoes.textContent = "🍅".repeat(Math.min(todayN, 12));
  const roundIdx = (state.completedWorks % LONG_BREAK_EVERY) + 1;
  el.roundInfo.textContent =
    state.mode === "work"
      ? `第 ${roundIdx} 个番茄 · 共 ${LONG_BREAK_EVERY} 个`
      : MODE_LABEL[state.mode];
  renderTasks();
}

function renderTasks() {
  el.taskList.innerHTML = "";
  state.tasks.forEach((t) => {
    const li = document.createElement("li");
    li.className = "task-item";
    if (t.done) li.classList.add("is-done");
    if (t.id === state.currentTaskId) li.classList.add("is-current");
    li.dataset.id = t.id;

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.className = "task-check";
    cb.checked = !!t.done;
    cb.addEventListener("click", (e) => {
      e.stopPropagation();
      t.done = cb.checked;
      STORAGE.saveTasks();
      renderTasks();
    });

    const title = document.createElement("span");
    title.className = "task-title";
    title.textContent = t.title;

    const del = document.createElement("button");
    del.className = "task-del";
    del.type = "button";
    del.setAttribute("aria-label", "删除任务");
    const delIcon = document.createElement("span");
    delIcon.dataset.icon = "close-small";
    delIcon.dataset.size = "14";
    setIcon(delIcon);
    del.appendChild(delIcon);
    del.addEventListener("click", (e) => {
      e.stopPropagation();
      state.tasks = state.tasks.filter((x) => x.id !== t.id);
      if (state.currentTaskId === t.id) {
        state.currentTaskId = null;
        STORAGE.saveCurrent();
      }
      STORAGE.saveTasks();
      renderTasks();
    });

    li.addEventListener("click", () => {
      state.currentTaskId = state.currentTaskId === t.id ? null : t.id;
      STORAGE.saveCurrent();
      renderTasks();
    });

    li.append(cb, title, del);
    el.taskList.appendChild(li);
  });
}

function addTask(title) {
  const trimmed = title.trim();
  if (!trimmed) return;
  const task = {
    id: `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: trimmed,
    pomodoros: 0,
    done: false,
  };
  state.tasks.push(task);
  if (!state.currentTaskId) {
    state.currentTaskId = task.id;
    STORAGE.saveCurrent();
  }
  STORAGE.saveTasks();
  renderTasks();
}

el.btnStart.addEventListener("click", () => {
  state.running ? pause() : start();
});
el.btnReset.addEventListener("click", reset);
el.btnSkip.addEventListener("click", skip);
el.modeTabs.forEach((tab) => {
  tab.addEventListener("click", () => setMode(tab.dataset.mode));
});
el.taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTask(el.taskInput.value);
  el.taskInput.value = "";
});

document.addEventListener("keydown", (e) => {
  const tag = (e.target && e.target.tagName) || "";
  if (tag === "INPUT" || tag === "TEXTAREA") return;
  if (e.code === "Space") {
    e.preventDefault();
    state.running ? pause() : start();
  } else if (e.key === "r" || e.key === "R") {
    reset();
  }
});

STORAGE.load();
applyAllIcons();
loadIconPark();
render();
