import Phaser from "phaser";
import { LEVELS } from "../data/levels";

export class MainScene extends Phaser.Scene {
  constructor() {
    super("WorldScene");
    this.playerSpeed = 180;
    this.jumpVelocity = -560;
    this.nodeTriggerConfig = {
      activateDistance: 52,
      releaseDistance: 68,
      cooldownMs: 500,
      debug: false,
    };
    this.currentNodeIndex = 0;
    this.triggerCooldownUntil = 0;
    this.levels = LEVELS;
    this.touchControls = {
      left: false,
      right: false,
      jump: false,
      interact: false,
    };
    this.prevTouchJump = false;
    this.prevTouchInteract = false;
    this.currentChallenge = null;
    this.challengeCollectibles = null;
    this.nearUnlockedNode = null;
    this.nodeTriggerCooldownUntil = 0;
    this.levelFlowState = "approachNode";
    // 玩家 SVG 的碰撞体尺寸基准（与旧 rectangle 占位一致）
    this.playerW = 34;
    this.playerH = 48;
  }

  create() {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor("#8fd7ff");
    this.physics.world.setBounds(0, 0, width, height);

    this.createMap(width, height);
    this.createNodes(height);
    this.createPlayer(height);
    this.createHud();
    this.createTouchControlsPhaser();
    this.createCollectiblesGroup();

    this.cursors = this.input.keyboard.createCursorKeys();
    this.jumpKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.interactKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E);
    this.enterKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    this.updateNodeVisualState();
    this.updateProgressLabel();
    this.events.on("mini-game-result", this.handleMiniGameResult, this);
    this.game.events.emit("main-scene-ready", this);

    // PC 端全屏/窗口尺寸变化时，画面/布局能跟着重建（早期原型用重启保证正确性）
    if (!this._didBindResize) {
      this._didBindResize = true;
      this.scale.on("resize", () => {
        // 防止 resize 连续触发导致重复 restart
        if (this._isRestarting) return;
        this._isRestarting = true;
        this.time.delayedCall(50, () => {
          this._isRestarting = false;
          this.scene.restart();
        });
      });
    }
  }

  update() {
    if (!this.player || !this.cursors || !this.body) return;
    this.handleMovement();
    this.updateNodeInteractionState();
  }

  createMap(width, height) {
    this.add.rectangle(width / 2, height / 2, width, height, 0xa6ddff).setDepth(-4);
    this.add.rectangle(width / 2, height - 116, width, 120, 0x74c685).setDepth(-3);
    this.platforms = this.physics.add.staticGroup();

    const platformData = [
      { x: width / 2, y: height - 28, w: width, h: 56 },
      { x: width / 2, y: height - 170, w: 150, h: 18 },
      { x: width - 78, y: height - 245, w: 118, h: 18 },
      { x: width - 185, y: height - 320, w: 150, h: 18 },
      { x: 92, y: height - 390, w: 130, h: 18 },
    ];

    platformData.forEach((item) => {
      // 可视层使用 tile SVG；物理碰撞仍保持不可见 rectangle，避免复杂的 tile 合成
      const textureKey = item.h <= 20 ? "tile_grass_block_top" : "tile_grass_block";
      const visual = this.add.image(item.x, item.y, textureKey).setDepth(-2);
      visual.setDisplaySize(item.w, item.h);
      const physicsBlock = this.add.rectangle(item.x, item.y, item.w, item.h, 0xffffff, 0);
      physicsBlock.setVisible(false);
      this.physics.add.existing(physicsBlock, true);
      this.platforms.add(physicsBlock);
    });
  }

  createPlayer(height) {
    // 用 BootScene preload 的 SVG 作为玩家可视层
    this.player = this.add.image(64, height - 72, "player_yellow_idle").setDepth(5);
    this.player.setDisplaySize(this.playerW, this.playerH);
    this.physics.add.existing(this.player);
    this.body = this.player.body;
    this.body.setCollideWorldBounds(true);
    // 明确碰撞体尺寸，避免 SVG 原始视图尺寸影响
    this.body.setSize(this.playerW, this.playerH);
    this.physics.add.collider(this.player, this.platforms);
  }

  createCollectiblesGroup() {
    this.challengeCollectibles = this.physics.add.group({
      allowGravity: false,
      immovable: true,
    });
    this.physics.add.overlap(this.player, this.challengeCollectibles, (_, collectible) => {
      this.collectChallengeItem(collectible);
    });
  }

  createNodes(height) {
    const pathPositions = [
      { x: 66, y: height - 72 },
      { x: 198, y: height - 214 },
      { x: 312, y: height - 280 },
      { x: 198, y: height - 360 },
      { x: 76, y: height - 430 },
    ];

    this.nodes = this.levels.map((level, index) => {
      const fallback = pathPositions[pathPositions.length - 1];
      const pos = pathPositions[index] || fallback;
      return this.makeNode(pos.x, pos.y, level.nodeLabel, index, level);
    });
  }

  makeNode(x, y, label, index, levelData) {
    // 节点图标：用 SVG 替代 circle 占位（后续通过 tint 实现完成/可解锁/未解锁状态）
    const icon = this.add.image(x, y, "node_icon").setDepth(4).setOrigin(0.5);
    icon.setDisplaySize(32, 32);
    const text = this.add
      .text(x, y, label, {
        fontSize: "12px",
        color: "#2c3f73",
        fontFamily: "Arial, sans-serif",
      })
      .setOrigin(0.5)
      .setDepth(5);
    return {
      index,
      x,
      y,
      unlocked: index === 0,
      completed: false,
      levelData,
      icon,
      text,
    };
  }

  createHud() {
    this.hudText = this.add
      .text(14, 12, "玩法：抵达节点后，收集3个数据碎片即可过关", {
        fontSize: "14px",
        color: "#1f3659",
        fontFamily: "Arial, sans-serif",
      })
      .setDepth(20)
      .setScrollFactor(0);

    this.progressText = this.add
      .text(14, 34, "", {
        fontSize: "14px",
        color: "#27437a",
        fontFamily: "Arial, sans-serif",
      })
      .setDepth(20)
      .setScrollFactor(0);

    this.levelHintText = this.add
      .text(14, 80, "", {
        fontSize: "13px",
        color: "#17315e",
        backgroundColor: "#e7f0ff",
        padding: { x: 8, y: 5 },
        fontFamily: "Arial, sans-serif",
        wordWrap: { width: this.scale.width - 28 },
      })
      .setDepth(21)
      .setScrollFactor(0);

    this.interactionText = this.add
      .text(14, 56, "", {
        fontSize: "14px",
        color: "#ffffff",
        backgroundColor: "#3858a3",
        padding: { x: 8, y: 4 },
        fontFamily: "Arial, sans-serif",
      })
      .setDepth(21)
      .setScrollFactor(0)
      .setVisible(false);
  }

  createTouchControlsPhaser() {
    if (this.phaserTouchControlsCreated) return;
    this.phaserTouchControlsCreated = true;

    // BootScene 预加载的 SVG keys: ui_left/ui_right/ui_jump/ui_interact
    const makeButton = (textureKey, controlKey, x, y) => {
      const img = this.add
        .image(x, y, textureKey)
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(50)
        .setAlpha(0.85);

      img.setInteractive({ useHandCursor: false });

      const setDown = (isDown) => {
        this.setTouchControlState({ [controlKey]: isDown });
        img.setAlpha(isDown ? 1 : 0.85);
      };

      img.on("pointerdown", (pointer) => {
        pointer?.event?.preventDefault?.();
        setDown(true);
      });

      img.on("pointerup", () => setDown(false));
      img.on("pointerupoutside", () => setDown(false));
      img.on("pointercancel", () => setDown(false));
      img.on("pointerout", () => setDown(false));
      img.on("pointerleave", () => setDown(false));

      return img;
    };

    this.touchControlButtons = {
      left: makeButton("ui_left", "left", 0, 0),
      right: makeButton("ui_right", "right", 0, 0),
      jump: makeButton("ui_jump", "jump", 0, 0),
      interact: makeButton("ui_interact", "interact", 0, 0),
    };

    this.layoutTouchControlsPhaser();

    // 适配缩放/视口变化
    this.scale.on("resize", () => this.layoutTouchControlsPhaser());
  }

  layoutTouchControlsPhaser() {
    if (!this.touchControlButtons) return;

    const w = this.scale.width;
    const h = this.scale.height;
    const margin = Math.max(10, w * 0.03);

    // SVG 原始尺寸为 64x64，这里按高度占比设置显示大小
    const buttonBaseSize = 64;
    const buttonSize = Math.max(56, Math.min(86, h * 0.18));
    const buttonScale = buttonSize / buttonBaseSize;

    const dirY = h - margin - buttonSize / 2;
    const leftDirX = margin + buttonSize / 2;
    const rightDirX = margin + buttonSize * 1.7;

    const rightGroupX = w - margin - buttonSize / 2;
    const interactY = dirY;
    const jumpY = interactY - buttonSize * 1.1;

    this.touchControlButtons.left.setPosition(leftDirX, dirY).setScale(buttonScale);
    this.touchControlButtons.right.setPosition(rightDirX, dirY).setScale(buttonScale);
    this.touchControlButtons.jump.setPosition(rightGroupX, jumpY).setScale(buttonScale);
    this.touchControlButtons.interact.setPosition(rightGroupX, interactY).setScale(buttonScale);
  }

  handleMovement() {
    const movingLeft = this.cursors.left.isDown || this.touchControls.left;
    const movingRight = this.cursors.right.isDown || this.touchControls.right;

    if (movingLeft) {
      this.body.setVelocityX(-this.playerSpeed);
      this.player.setFlipX(true);
    } else if (movingRight) {
      this.body.setVelocityX(this.playerSpeed);
      this.player.setFlipX(false);
    } else {
      this.body.setVelocityX(0);
    }

    const wantsJump =
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.space) ||
      Phaser.Input.Keyboard.JustDown(this.jumpKey) ||
      (this.touchControls.jump && !this.prevTouchJump);

    if (wantsJump && this.body.blocked.down) {
      this.body.setVelocityY(this.jumpVelocity);
      this.player.setTexture("player_yellow_jump");
    }
    this.prevTouchJump = this.touchControls.jump;

    // 走路/待机/空中反馈纹理（轻量替代旧 rectangle 的颜色切换）
    const isInAir = !this.body.blocked.down || this.body.velocity.y < 0;
    if (isInAir) {
      if (this.body.velocity.y < 0) this.player.setTexture("player_yellow_jump");
      // 下落先复用 jump，后续可细分 fall/duck
      return;
    }

    if (movingLeft || movingRight) {
      const step = Math.floor(this.time.now / 140) % 2;
      this.player.setTexture(step === 0 ? "player_yellow_walk_a" : "player_yellow_walk_b");
      return;
    }

    this.player.setTexture("player_yellow_idle");
  }

  updateNodeInteractionState() {
    const availableNode = this.nodes.find((node) => node.unlocked && !node.completed);
    if (!availableNode) {
      this.nearUnlockedNode = null;
      if (!this.currentChallenge) this.interactionText.setVisible(false);
      return;
    }

    const nearTarget = Phaser.Math.Distance.Between(
      this.player.x,
      this.player.y,
      availableNode.x,
      availableNode.y
    );

    const isNear = nearTarget <= this.nodeTriggerConfig.activateDistance;
    const isReleased = nearTarget > this.nodeTriggerConfig.releaseDistance;
    if (isReleased) this.nearUnlockedNode = null;

    if (isNear) {
      const enteredRange = this.nearUnlockedNode !== availableNode.index;
      this.nearUnlockedNode = availableNode.index;
      const levelTitle = availableNode.levelData.title;
      if (!this.currentChallenge) {
        this.interactionText.setText(`接近 ${levelTitle}：自动开始（或按 E）`);
        this.interactionText.setVisible(true);
        const wantsInteract = this.isInteractPressed();
        if (enteredRange || wantsInteract) {
          this.tryStartNodeChallenge(availableNode);
        }
      }
    } else if (!this.currentChallenge) {
      this.interactionText.setVisible(false);
    }
  }

  tryStartNodeChallenge(node) {
    const now = this.time.now;
    if (this.currentChallenge) return;
    if (this.nearUnlockedNode !== node.index) return;
    if (now < this.nodeTriggerCooldownUntil) return;
    this.nodeTriggerCooldownUntil = now + this.nodeTriggerConfig.cooldownMs;
    this.logNodeTrigger(`triggered ${node.levelData.nodeLabel}`);
    this.events.emit("node-triggered", {
      nodeIndex: node.index,
      nodeId: node.levelData.id,
      level: node.levelData,
      miniGameType: node.levelData.miniGameType,
      miniGameConfig: node.levelData.miniGameConfig,
    });
    this.startNodeChallenge(node);
  }

  startNodeChallenge(node) {
    if (this.currentChallenge) return;
    const level = node.levelData;
    const isCollectMode = level.miniGameType === "collectibles";
    let total = 0;
    if (isCollectMode) {
      this.clearCollectibles();
      const requiredCollectibles = level.passRule.required;
      const spawnPoints = this.getCollectibleSpawnPoints(node.index, requiredCollectibles);
      spawnPoints.forEach((point) => {
        const item = this.add
          .image(point.x, point.y, "collectible_fragment")
          .setDepth(6)
          .setOrigin(0.5);
        item.setDisplaySize(24, 24);
        this.physics.add.existing(item);
        item.body.setAllowGravity(false);
        item.body.setImmovable(true);
        this.challengeCollectibles.add(item);

        // Arcade 碰撞体尺寸与占位一致
        item.body.setSize(24, 24);
      });
      total = spawnPoints.length;
    }
    this.currentChallenge = {
      node,
      level,
      total,
      collected: 0,
    };
    this.transitionLevelFlowState(node.levelData.hasDialog ? "optionalDialog" : "miniGame", node);
    this.updateChallengeHint();
    this.events.emit("challenge-started", {
      level: node.levelData,
      nodeIndex: node.index,
      total,
    });
  }

  collectChallengeItem(collectible) {
    if (!this.currentChallenge || !collectible.active) return;
    collectible.destroy();
    this.currentChallenge.collected += 1;
    this.updateChallengeHint();
    if (this.currentChallenge.collected >= this.currentChallenge.total) {
      this.completeNodeChallenge();
    }
  }

  completeNodeChallenge(overrideScore) {
    const node = this.currentChallenge?.node;
    if (!node) return;
    const now = this.time.now;
    if (now < this.triggerCooldownUntil) return;
    this.triggerCooldownUntil = now + 300;

    node.completed = true;
    this.transitionLevelFlowState("result", node);
    const nextNode = this.nodes[node.index + 1];
    if (nextNode) nextNode.unlocked = true;
    const finishedLevel = this.currentChallenge.level;
    const earnedScore = overrideScore ?? finishedLevel.score;
    this.currentChallenge = null;
    this.clearCollectibles();
    this.updateNodeVisualState();
    this.updateProgressLabel();
    this.transitionLevelFlowState("unlockNext", node);

    const completedCount = this.nodes.filter((item) => item.completed).length;
    const totalNodes = this.nodes.length;
    this.events.emit("challenge-completed", {
      nodeIndex: node.index,
      nodeId: `node-${node.index + 1}`,
      level: finishedLevel,
      earnedScore,
      completedCount,
      totalNodes,
      isFinished: completedCount === totalNodes,
    });
    this.transitionLevelFlowState("approachNode", nextNode || null);
  }

  handleMiniGameResult(payload) {
    if (!this.currentChallenge) return;
    if (payload.nodeIndex !== this.currentChallenge.node.index) return;
    if (!payload.passed) {
      this.transitionLevelFlowState("result", this.currentChallenge.node);
      this.events.emit("challenge-progress", {
        nodeIndex: payload.nodeIndex,
        message: payload.feedback || "挑战失败，请重试。",
      });
      this.events.emit("challenge-failed", {
        nodeIndex: payload.nodeIndex,
      });
      this.currentChallenge = null;
      this.transitionLevelFlowState("approachNode", null);
      return;
    }

    this.completeNodeChallenge(payload.earnedScore);
  }

  updateNodeVisualState() {
    this.nodes.forEach((node) => {
      if (node.completed) {
        node.icon.setTint(0x65d98f).setAlpha(1).setScale(1.0);
      } else if (node.unlocked) {
        node.icon.setTint(0xfff6c0).setAlpha(1).setScale(1.05);
      } else {
        node.icon.setTint(0xe2e8ff).setAlpha(0.9).setScale(0.95);
      }
    });
  }

  updateProgressLabel() {
    const completedCount = this.nodes.filter((node) => node.completed).length;
    this.progressText.setText(`节点进度：${completedCount} / ${this.nodes.length}`);

    const availableNode = this.nodes.find((node) => node.unlocked && !node.completed);
    if (!availableNode) {
      this.levelHintText.setText("全部节点已完成，等待终点结算逻辑接入。");
      return;
    }

    const level = availableNode.levelData;
    const roleLabel = `（${level.npcRole}）`;
    const dialogText = level.hasDialog ? level.dialog : level.miniGameConfig.hint;
    this.levelHintText.setText(`下一节点：${level.title}\n${level.npcName}${roleLabel}：${dialogText}`);
  }

  updateChallengeHint() {
    if (!this.currentChallenge) {
      this.interactionText.setVisible(false);
      return;
    }
    const { level, collected, total } = this.currentChallenge;
    if (level.miniGameType === "collectibles") {
      this.interactionText.setText(`进行中 ${level.title}：已收集 ${collected}/${total}`);
    } else {
      this.interactionText.setText(`进行中 ${level.title}：请在任务面板完成题目`);
    }
    this.interactionText.setVisible(true);
  }

  clearCollectibles() {
    if (!this.challengeCollectibles) return;
    this.challengeCollectibles.getChildren().forEach((item) => item.destroy());
  }

  getCollectibleSpawnPoints(nodeIndex, totalCollectibles = 3) {
    const preset = [
      [
        { x: 110, y: 710 },
        { x: 190, y: 660 },
        { x: 300, y: 620 },
      ],
      [
        { x: 165, y: 640 },
        { x: 270, y: 590 },
        { x: 332, y: 555 },
      ],
      [
        { x: 320, y: 560 },
        { x: 258, y: 518 },
        { x: 206, y: 485 },
      ],
      [
        { x: 190, y: 500 },
        { x: 126, y: 462 },
        { x: 80, y: 430 },
      ],
      [
        { x: 88, y: 430 },
        { x: 150, y: 470 },
        { x: 220, y: 515 },
      ],
    ];
    const selected = preset[nodeIndex] || preset[0];
    if (totalCollectibles <= selected.length) return selected.slice(0, totalCollectibles);

    const extended = [...selected];
    const fallback = preset[0];
    while (extended.length < totalCollectibles) {
      const point = fallback[extended.length % fallback.length];
      extended.push({ x: point.x + extended.length * 6, y: point.y - extended.length * 4 });
    }
    return extended;
  }

  setTouchControlState(controlState = {}) {
    this.touchControls = {
      ...this.touchControls,
      ...controlState,
    };
  }

  isInteractPressed() {
    const touchPressed = this.touchControls.interact && !this.prevTouchInteract;
    const keyboardPressed =
      Phaser.Input.Keyboard.JustDown(this.interactKey) ||
      Phaser.Input.Keyboard.JustDown(this.enterKey);
    this.prevTouchInteract = this.touchControls.interact;
    return touchPressed || keyboardPressed;
  }

  logNodeTrigger(message) {
    if (!this.nodeTriggerConfig.debug) return;
    // 仅在调试开关打开时输出，便于排查节点触发问题。
    console.log(`[NodeTrigger] ${message}`);
  }

  transitionLevelFlowState(nextState, node) {
    this.levelFlowState = nextState;
    this.events.emit("level-flow-state", {
      state: nextState,
      nodeIndex: node?.index ?? null,
      nodeId: node?.levelData?.id ?? null,
    });
  }

  focusAvailableNode() {
    const availableNode = this.nodes.find((node) => node.unlocked && !node.completed);
    if (!availableNode || !this.body) return;
    this.player.x = Phaser.Math.Clamp(availableNode.x - 26, 20, this.scale.width - 20);
    this.player.y = availableNode.y - 24;
    this.body.setVelocity(0, 0);
  }
}
