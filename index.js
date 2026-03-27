import Phaser from "phaser";
import "./index.scss";
import { gameConfig } from "./src/game/config";
import { OverlayUI } from "./src/game/ui/overlay";

let game;
let overlay;

function bootstrapGame() {
  if (game) return;
  const overlayRoot = document.getElementById("ui-root");
  if (overlayRoot) overlay = new OverlayUI(overlayRoot);
  game = new Phaser.Game(gameConfig);

  game.events.on("main-scene-ready", (scene) => {
    if (!overlay) return;
    overlay.bindScene(scene);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrapGame);
} else {
  bootstrapGame();
}
