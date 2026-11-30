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
