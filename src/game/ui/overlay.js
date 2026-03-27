import { createMiniGameSession } from "./miniGames";

export class OverlayUI {
  constructor(rootElement) {
    this.root = rootElement;
    this.score = 0;
    this.completedLevels = 0;
    this.totalLevels = 0;
    this.renderShell();
  }

  bindScene(scene) {
    this.scene = scene;
    scene.events.on("node-triggered", (payload) => {
      this.handleNodeTriggered(payload);
    });
    scene.events.on("challenge-started", (payload) => {
      this.showToast(`关卡开始：${payload.level.title}`);
      this.updateObjective(payload.level);
    });
    scene.events.on("challenge-progress", (payload) => {
      this.showToast(payload.message, 1200);
    });
    scene.events.on("challenge-failed", () => {
      this.closeMiniGamePanel();
      this.closeDialogPanel();
    });
    scene.events.on("challenge-completed", (payload) => {
      this.handleChallengeCompleted(payload);
      this.closeMiniGamePanel();
      this.closeDialogPanel();
    });
  }

  renderShell() {
    this.root.innerHTML = `
      <div class="overlay-hud">
        <div class="overlay-chip">积分：<span data-role="score">0</span></div>
        <div class="overlay-chip">进度：<span data-role="progress">0 / 5</span></div>
        <div class="overlay-chip overlay-chip-light">目标：<span data-role="objective">前往发光节点</span></div>
      </div>
      <div class="mini-game-panel" data-role="mini-game-panel" hidden>
        <div class="mini-game-card">
          <div class="mini-game-title" data-role="mini-title"></div>
          <div class="mini-game-meta" data-role="mini-meta"></div>
          <div class="mini-game-objective" data-role="mini-objective"></div>
          <div class="mini-game-progress" data-role="mini-progress"></div>
          <div class="mini-game-prompt" data-role="mini-prompt"></div>
          <div class="mini-game-options" data-role="mini-options"></div>
          <div class="mini-game-hint" data-role="mini-hint"></div>
        </div>
      </div>
      <div class="dialog-panel" data-role="dialog-panel" hidden>
        <div class="dialog-card">
          <div class="dialog-title" data-role="dialog-title"></div>
          <div class="dialog-body" data-role="dialog-body"></div>
          <button class="dialog-btn" data-role="dialog-confirm">继续任务</button>
        </div>
      </div>
      <div class="overlay-toast" data-role="toast" hidden></div>
    `;

    this.scoreValue = this.root.querySelector('[data-role="score"]');
    this.progressValue = this.root.querySelector('[data-role="progress"]');
    this.objectiveValue = this.root.querySelector('[data-role="objective"]');
    this.toast = this.root.querySelector('[data-role="toast"]');
    this.miniGamePanel = this.root.querySelector('[data-role="mini-game-panel"]');
    this.miniTitle = this.root.querySelector('[data-role="mini-title"]');
    this.miniMeta = this.root.querySelector('[data-role="mini-meta"]');
    this.miniObjective = this.root.querySelector('[data-role="mini-objective"]');
    this.miniProgress = this.root.querySelector('[data-role="mini-progress"]');
    this.miniPrompt = this.root.querySelector('[data-role="mini-prompt"]');
    this.miniOptions = this.root.querySelector('[data-role="mini-options"]');
    this.miniHint = this.root.querySelector('[data-role="mini-hint"]');
    this.dialogPanel = this.root.querySelector('[data-role="dialog-panel"]');
    this.dialogTitle = this.root.querySelector('[data-role="dialog-title"]');
    this.dialogBody = this.root.querySelector('[data-role="dialog-body"]');
    this.dialogConfirm = this.root.querySelector('[data-role="dialog-confirm"]');
    this.bindDialogActions();
  }

  handleChallengeCompleted(payload) {
    const { level, completedCount, totalNodes } = payload;
    this.completedLevels = completedCount;
    this.totalLevels = totalNodes;
    this.progressValue.textContent = `${completedCount} / ${totalNodes}`;
    this.score += payload.earnedScore || 0;
    this.scoreValue.textContent = String(this.score);
    this.scoreValue.classList.remove("score-pop");
    void this.scoreValue.offsetWidth;
    this.scoreValue.classList.add("score-pop");
    if (payload.isFinished) {
      this.updateObjective(null);
      this.showToast(`通关成功！总分 ${this.score} 分，点击刷新可重玩。`, 3600);
      return;
    }
    this.showToast(`完成 ${level.title}，获得 ${payload.earnedScore} 分`);
  }

  updateObjective(level) {
    if (!level) {
      this.objectiveValue.textContent = "全部关卡完成";
      return;
    }
    this.objectiveValue.textContent = `${level.title}（任务进行中）`;
  }

  showToast(message, duration = 1800) {
    if (!this.toast) return;
    this.toast.textContent = message;
    this.toast.hidden = false;
    window.clearTimeout(this.toastTimer);
    this.toastTimer = window.setTimeout(() => {
      this.toast.hidden = true;
    }, duration);
  }

  bindTouchButtons() {
    const touchButtons = this.root.querySelectorAll("[data-touch]");
    const pressStartEvents = ["pointerdown"];
    const pressEndEvents = ["pointerup", "pointercancel", "pointerleave"];

    touchButtons.forEach((button) => {
      const key = button.dataset.touch;
      if (!key) return;
      pressStartEvents.forEach((eventName) => {
        button.addEventListener(eventName, (event) => {
          event.preventDefault();
          this.touchState[key] = true;
          this.syncTouchControls();
        });
      });
      pressEndEvents.forEach((eventName) => {
        button.addEventListener(eventName, (event) => {
          event.preventDefault();
          this.touchState[key] = false;
          this.syncTouchControls();
        });
      });
    });
  }

  syncTouchControls() {
    if (!this.scene) return;
    this.scene.setTouchControlState(this.touchState);
  }

  handleNodeTriggered(payload) {
    if (!payload?.level) return;
    if (payload.level.hasDialog) {
      this.pendingPayload = payload;
      this.renderDialog(payload.level);
      return;
    }
    this.startMiniGame(payload);
  }

  startMiniGame(payload) {
    if (!payload?.level) return;
    this.activeNodeIndex = payload.nodeIndex;
    this.activeSession = createMiniGameSession(payload.level);
    this.closeDialogPanel();
    this.renderMiniGameView(this.activeSession.initialView());
  }

  renderMiniGameView(view) {
    if (!this.miniGamePanel) return;
    this.miniTitle.textContent = view.title || "任务";
    this.miniMeta.textContent = `${view.npcName || ""} ${view.npcRole ? `| ${view.npcRole}` : ""}`.trim();
    this.miniObjective.textContent = view.objective || "";
    this.miniProgress.textContent = view.progressText || "";
    this.miniPrompt.textContent = view.prompt || "";
    this.miniHint.textContent = view.hint ? `提示：${view.hint}` : "";
    this.miniOptions.innerHTML = "";

    (view.options || []).forEach((option) => {
      const button = document.createElement("button");
      button.className = "mini-option-btn";
      button.textContent = option;
      button.addEventListener("click", () => {
        this.handleMiniGameAnswer(option);
      });
      this.miniOptions.appendChild(button);
    });

    this.miniGamePanel.hidden = false;
  }

  handleMiniGameAnswer(answer) {
    if (!this.activeSession || this.activeNodeIndex == null || !this.scene) return;
    const result = this.activeSession.submit(answer);
    if (!result.done && result.nextView) {
      this.showToast(result.feedback);
      this.renderMiniGameView(result.nextView);
      return;
    }

    this.scene.events.emit("mini-game-result", {
      nodeIndex: this.activeNodeIndex,
      passed: result.passed,
      earnedScore: result.earnedScore || 0,
      feedback: result.feedback || "",
    });
  }

  closeMiniGamePanel() {
    if (this.miniGamePanel) this.miniGamePanel.hidden = true;
    this.activeSession = null;
    this.activeNodeIndex = null;
  }

  bindDialogActions() {
    if (!this.dialogConfirm) return;
    this.dialogConfirm.addEventListener("click", () => {
      if (!this.pendingPayload) return;
      const payload = this.pendingPayload;
      this.pendingPayload = null;
      this.startMiniGame(payload);
    });
  }

  renderDialog(level) {
    if (!this.dialogPanel) return;
    this.dialogTitle.textContent = `${level.npcName}（${level.npcRole}）`;
    this.dialogBody.textContent = level.dialog;
    this.dialogPanel.hidden = false;
  }

  closeDialogPanel() {
    if (this.dialogPanel) this.dialogPanel.hidden = true;
  }
}
