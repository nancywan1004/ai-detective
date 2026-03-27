export function createMiniGameSession(level) {
  const { miniGameType, miniGameConfig, passRule } = level;

  if (miniGameType === "mixed-rapid") {
    return createMixedRapidSession(level, miniGameConfig, passRule);
  }
  return createSingleChoiceSession(level, miniGameConfig);
}

function createSingleChoiceSession(level, config) {
  return {
    mode: "single-choice",
    initialView() {
      return {
        title: level.title,
        npcName: level.npcName,
        npcRole: level.npcRole,
        objective: config.objective,
        prompt: config.prompt,
        options: config.options,
        hint: config.hint,
        progressText: "第 1 / 1 题",
      };
    },
    submit(answer) {
      const passed = answer === config.answer;
      return {
        done: true,
        passed,
        earnedScore: passed ? level.score : 0,
        feedback: passed ? "判断正确，节点解锁。" : `判断有误。提示：${config.hint}`,
      };
    },
  };
}

function createMixedRapidSession(level, config, passRule) {
  const rounds = config.rounds || [];
  let cursor = 0;
  let correctCount = 0;
  const requiredCorrect = passRule?.required ?? config.requiredCorrect ?? rounds.length;

  return {
    mode: "mixed-rapid",
    initialView() {
      const firstRound = rounds[0];
      return {
        title: level.title,
        npcName: level.npcName,
        npcRole: level.npcRole,
        objective: config.objective,
        prompt: firstRound.prompt,
        options: firstRound.options,
        hint: config.hint,
        progressText: `第 1 / ${rounds.length} 题`,
      };
    },
    submit(answer) {
      const currentRound = rounds[cursor];
      if (answer === currentRound.answer) correctCount += 1;
      cursor += 1;

      if (cursor >= rounds.length) {
        const passed = correctCount >= requiredCorrect;
        return {
          done: true,
          passed,
          earnedScore: passed ? level.score : 0,
          feedback: passed
            ? `终局挑战成功，答对 ${correctCount}/${rounds.length}。`
            : `挑战失败，仅答对 ${correctCount}/${rounds.length}。${config.hint}`,
        };
      }

      const nextRound = rounds[cursor];
      return {
        done: false,
        passed: false,
        feedback: `当前进度：答对 ${correctCount}/${cursor}，继续下一题。`,
        nextView: {
          title: level.title,
          npcName: level.npcName,
          npcRole: level.npcRole,
          objective: config.objective,
          prompt: nextRound.prompt,
          options: nextRound.options,
          hint: config.hint,
          progressText: `第 ${cursor + 1} / ${rounds.length} 题`,
        },
      };
    },
  };
}
