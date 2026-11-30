const player = document.querySelector("#comparison");
const errorNotice = document.querySelector("#video-error");
const openVideo = document.querySelector("#download-video");
const leftLabel = document.querySelector("#left-label");
const viewButtons = [...document.querySelectorAll("[data-view]")];
const views = {
  reference: {
    label: "剪映官网参考",
    source: "assets/doubao-reference.mp4",
    poster: "assets/reference-poster.jpg",
  },
  iterations: {
    label: "Dream Mirror · 初版复刻",
    source: "assets/doubao-iterations.mp4",
    poster: "assets/iterations-poster.jpg",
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
    player.setAttribute("aria-label", view.label + "与 Dream Mirror 手部细化版同步对照");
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

const dialog = document.querySelector("#seedance-dialog");
const secondaryPlayer = document.querySelector("#seedance-video");
const groundedPlayer = document.querySelector("#seedance-grounded");

player.addEventListener("play", () => groundedPlayer.pause());
groundedPlayer.addEventListener("play", () => player.pause());
document.querySelector("#open-seedance").addEventListener("click", () => {
  player.pause();
  groundedPlayer.pause();
  if (!secondaryPlayer.getAttribute("src")) secondaryPlayer.src = "assets/seedance-reference.mp4";
  dialog.showModal();
  secondaryPlayer.play().catch(() => {});
});
dialog.addEventListener("close", () => secondaryPlayer.pause());

const motionScrub = document.querySelector("#motion-scrub");
const motionImage = document.querySelector("#motion-image");
const motionPhase = document.querySelector("#motion-phase");
const motionAnchor = document.querySelector("#motion-anchor");
const motionFrame = document.querySelector("#motion-frame");

motionScrub.addEventListener("input", () => {
  const entry = motionFrames[Number(motionScrub.value) - Number(motionScrub.min)];
  motionImage.src = "assets/motion/frame-" + entry.frame + ".jpg";
  motionImage.alt = "实际骨架投影，第 " + entry.frame + " 帧，" + entry.status;
  if (motionPhase.textContent !== entry.status) motionPhase.textContent = entry.status;
  motionPhase.classList.toggle("flight", !entry.anchor);
  motionAnchor.value = entry.anchor ?? "—";
  motionFrame.value = entry.frame;
});

motionScrub.addEventListener("pointerenter", () => {
  motionFrames.forEach(({ frame }) => {
    const image = new Image();
    image.src = "assets/motion/frame-" + frame + ".jpg";
  });
}, { once: true });

const diagnosticViews = {
  reference: ["带观测噪声的合成参考，座垫为粉色。", "合成参考帧，粉色座垫、蓝色靠背和两条椅腿。"],
  candidate: ["初稿只在座垫部件注入了颜色偏差。", "合成初稿，座垫呈灰紫色。"],
  residual: ["金线是自适应残差区域，蓝框是固定 4×4 网格。", "椅子局部残差热图，金色边界包围座垫，蓝色框表示固定网格。"],
  sources: ["绿色区域是可见图层 ID 4，映射到场景里的座垫。", "绘制来源图，座垫为绿色，靠背和椅腿使用其他颜色。"],
  repaired: ["修订版由已接受的参数重渲染，座垫恢复粉色。", "修订后渲染，座垫色调与参考更接近。"],
};
const diagnosticButtons = [...document.querySelectorAll("[data-diagnostic]")];
const diagnosticImage = document.querySelector("#diagnostic-image");
const diagnosticCaption = document.querySelector("#diagnostic-caption");

diagnosticButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const key = button.dataset.diagnostic;
    const [caption, alt] = diagnosticViews[key];
    diagnosticImage.src = "assets/technology/chair-" + key + ".png";
    diagnosticImage.alt = alt;
    diagnosticCaption.textContent = caption;
    diagnosticButtons.forEach((control) => {
      control.setAttribute("aria-pressed", String(control === button));
    });
  });
});
