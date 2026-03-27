import Phaser from "phaser";
import { BootScene } from "./scenes/BootScene";
import { MainScene } from "./scenes/MainScene";

export const gameConfig = {
  type: Phaser.AUTO,
  parent: "game-root",
  width: 844,
  height: 390,
  backgroundColor: "#9bd6ff",
  scene: [BootScene, MainScene],
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 900 },
      debug: false,
    },
  },
  scale: {
    orientation: Phaser.Scale.Orientation.LANDSCAPE,
    // 使用 FIT 让 Phaser 根据视口尺寸自动调整画布缩放
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
};
