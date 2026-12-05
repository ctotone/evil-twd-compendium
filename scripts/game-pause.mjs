const PAUSE_IMAGE = new URL("../assets/icons/divers/menace_image.webp", import.meta.url).href;
const REST_FRAME = {transform: "scale(1)", opacity: 0.40};
const PULSE = [
  REST_FRAME,
  {transform: "scale(1.08)", opacity: 1},
  REST_FRAME
];
let pulse;

Hooks.on("renderGamePause", (_app, element) => {
  if (game.system.id !== "twdu") return;

  pulse?.cancel();
  pulse = undefined;

  const image = element.querySelector(":scope > img");
  if (!image) return;

  image.src = PAUSE_IMAGE;
  image.style.content = "normal";
  image.classList.remove("fa-spin");
  if (!game.paused) return;

  pulse = image.animate(PULSE, {duration: 10000, easing: "ease-in-out", iterations: Infinity});
});
