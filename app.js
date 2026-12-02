const player = document.querySelector("#comparison");
const errorNotice = document.querySelector("#video-error");
const openVideo = document.querySelector("#download-video");
const leftLabel = document.querySelector("#left-label");
const viewButtons = [...document.querySelectorAll("[data-view]")];
const views = {
  reference: {
    label: "剪映官网参考",
    source: "assets/doubao/cc-v1-reference.mp4",
    poster: "assets/doubao/cc-v1-reference.jpg",
  },
  iterations: {
    label: "Dream Mirror · 上一版",
    source: "assets/doubao/cc-v1-previous.mp4",
    poster: "assets/doubao/cc-v1-previous.jpg",
  },
};
let pendingTime = 0;
let resumeOnLoad = false;

player.addEventListener("loadedmetadata", () => {
  player.currentTime = Math.min(pendingTime, player.duration);
  if (resumeOnLoad) player.play().catch(() => {});
  resumeOnLoad = false;
});
player.addEventListener("error", () => {
  errorNotice.hidden = false;
});
viewButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-pressed") === "true") return;
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA) {
      pendingTime = player.currentTime;
      resumeOnLoad = !player.paused;
    }
    const view = views[button.dataset.view];
    leftLabel.textContent = view.label;
    player.setAttribute("aria-label", view.label + "与 Dream Mirror Claude Code 版同步对照");
    player.poster = view.poster;
    openVideo.href = view.source;
    errorNotice.hidden = true;
    player.src = view.source;
    viewButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    if (pendingTime || resumeOnLoad) player.load();
  });
});

document.querySelectorAll("[data-time]").forEach((button) => {
  button.addEventListener("click", () => {
    pendingTime = Number(button.dataset.time);
    if (player.readyState >= HTMLMediaElement.HAVE_METADATA) player.currentTime = pendingTime;
    player.play().catch(() => {});
  });
});

const seedanceComparison = document.querySelector("#seedance-comparison");
const seedanceNarrow = matchMedia("(max-width: 700px)");
const seedanceModes = [...document.querySelectorAll("[data-seedance-mode]")];
const seedanceCaption = document.querySelector("#seedance-media-caption");
const seedanceChapters = document.querySelector("#seedance-chapters");
const seedanceLegend = document.querySelector("#seedance-proof-legend");
const seedanceError = document.querySelector("#seedance-media-error");
const seedanceLink = document.querySelector("#seedance-media-link");
const seedanceClips = {
  film: {
    wide: ["comparison", 1728, 362],
    narrow: ["comparison-stacked", 560, 1044],
    caption: "15.08 秒 · 362 帧 · 24 fps",
    label: "剪映原片、Dream Mirror 纯代码版和生成工具版全片同步对照",
  },
  repair: {
    wide: ["revision-proof", 1136, 736],
    caption: "同一指令 · 修改前后 · 0.5 倍速",
    label: "纯代码版与生成工具版隐藏圈选控件和片尾字标的返修前后对照",
  },
};
const seedanceEvents = { controls: 0, title: 4 };
let seedanceMode = "film";
let seedanceSeek = null;

function setSeedanceClip(mode, time = null, autoplay = false) {
  seedanceMode = mode;
  const clip = seedanceClips[mode];
  const [name, width, height] = seedanceNarrow.matches && clip.narrow ? clip.narrow : clip.wide;
  const path = `assets/seedance/${name}`;
  const source = `${path}.mp4?v=timeline-v1`;
  const sourceChanged = seedanceComparison.getAttribute("src") !== source;
  seedanceSeek = time;
  if (sourceChanged) {
    seedanceError.hidden = true;
    seedanceComparison.width = width;
    seedanceComparison.height = height;
    seedanceComparison.poster = `${path}.jpg?v=timeline-v1`;
    seedanceComparison.src = source;
    seedanceLink.href = source;
    seedanceComparison.load();
  } else if (seedanceComparison.readyState >= HTMLMediaElement.HAVE_METADATA) {
    applySeedanceSeek();
  }
  seedanceComparison.setAttribute("aria-label", clip.label);
  seedanceCaption.textContent = clip.caption;
  seedanceChapters.hidden = mode !== "repair";
  seedanceLegend.hidden = mode !== "repair";
  seedanceModes.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.seedanceMode === mode)));
  if (autoplay) seedanceComparison.play().catch(() => {});
}

function applySeedanceSeek() {
  if (seedanceSeek === null) return;
  seedanceComparison.currentTime = Math.min(seedanceSeek, seedanceComparison.duration);
  seedanceSeek = null;
}

seedanceComparison.addEventListener("loadedmetadata", applySeedanceSeek);
seedanceComparison.addEventListener("error", () => { seedanceError.hidden = false; });
seedanceModes.forEach((button) => {
  button.addEventListener("click", () => {
    if (seedanceMode !== button.dataset.seedanceMode) setSeedanceClip(button.dataset.seedanceMode);
  });
});
document.querySelectorAll("[data-seedance-event]").forEach((control) => {
  control.addEventListener("click", () => setSeedanceClip("repair", seedanceEvents[control.dataset.seedanceEvent], true));
});
seedanceNarrow.addEventListener("change", () => {
  if (seedanceMode === "film") setSeedanceClip(seedanceMode, seedanceComparison.currentTime, !seedanceComparison.paused);
});
setSeedanceClip(seedanceMode);
player.addEventListener("play", () => {
  if (!player.paused) seedanceComparison.pause();
});
seedanceComparison.addEventListener("play", () => {
  if (!seedanceComparison.paused) player.pause();
});

const motionScrub = document.querySelector("#motion-scrub");
const motionImage = document.querySelector("#motion-image");
const motionPhase = document.querySelector("#motion-phase");
const motionAnchor = document.querySelector("#motion-anchor");
const motionFrame = document.querySelector("#motion-frame");

motionScrub.addEventListener("input", () => {
  const entry = motionFrames[Number(motionScrub.value) - Number(motionScrub.min)];
  motionImage.src = "assets/motion/frame-" + entry.frame + ".jpg?v=character-identity";
  motionImage.alt = "实际骨架投影，第 " + entry.frame + " 帧，" + entry.status;
  if (motionPhase.textContent !== entry.status) motionPhase.textContent = entry.status;
  motionPhase.classList.toggle("flight", !entry.anchor);
  motionAnchor.value = entry.anchor ?? "—";
  motionFrame.value = entry.frame;
});

motionScrub.addEventListener("pointerenter", () => {
  motionFrames.forEach(({ frame }) => {
    const image = new Image();
    image.src = "assets/motion/frame-" + frame + ".jpg?v=character-identity";
  });
}, { once: true });

const revisions = {
  character: {
    time: "00:04.75 · 第 114 帧",
    note: "人物主体不像。我们补齐三个视角的角色素材，把头脸、头发和耳机接入原有颈部姿势、相机和深度遮挡，再在原机位复测。",
    alt: ["桌前镜头第 114 帧，替换角色前的版本", "桌前镜头第 114 帧，替换角色后的版本"],
  },
  hand: {
    time: "00:12.42 · 第 298 帧",
    note: "手势不自然。我们重做手掌和手指的连续网格，调整指腹落键的角度，让键帽随接触下沉。",
    alt: ["按键镜头第 298 帧，手部细化前的版本", "按键镜头第 298 帧，指腹接触键帽的手部细化版"],
  },
};
const revisionButtons = [...document.querySelectorAll("[data-revision]")];
const revisionTime = document.querySelector("#revision-time");
const revisionNote = document.querySelector("#revision-note");
const revisionFrames = ["before", "after"].map((side) => document.querySelector("#revision-" + side));

revisionButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.revision;
    const revision = revisions[key];
    revisionTime.textContent = revision.time;
    revisionNote.textContent = revision.note;
    revisionFrames.forEach((frame, index) => {
      const side = index === 0 ? "before" : "after";
      frame.src = "assets/process/" + key + "-" + side + ".jpg";
      frame.alt = revision.alt[index];
    });
    revisionButtons.forEach((control) => {
      control.setAttribute("aria-pressed", String(control === button));
    });
  });
});

document.querySelectorAll("[data-style-explorer]").forEach((explorer) => {
  const steps = Array.from(explorer.querySelectorAll("[data-style-nav] a"), (link) => ({
    link,
    panel: document.getElementById(link.hash.slice(1)),
  }));

  function findStep(hash) {
    const target = document.getElementById(hash.slice(1));
    return steps.find(({ panel }) => panel.contains(target));
  }

  function showStep(selected) {
    steps.forEach(({ link, panel }) => {
      const active = panel === selected.panel;
      if (!active && !panel.hidden) panel.querySelector("video")?.pause();
      panel.hidden = !active;
      if (active) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  showStep(findStep(location.hash) ?? steps[0]);
  window.addEventListener("hashchange", () => {
    const step = findStep(location.hash);
    if (step) showStep(step);
  });

  explorer.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    const step = findStep(link.hash);
    if (!step) return;

    event.preventDefault();
    showStep(step);
    if (location.hash !== link.hash) history.pushState(null, "", link.hash);

    step.panel.focus({ preventScroll: true });
    const panel = step.panel.getBoundingClientRect();
    if (panel.top < 0 || panel.top + Math.min(panel.height, 160) > window.innerHeight) {
      step.panel.scrollIntoView({ block: "start" });
    }
  });
});
