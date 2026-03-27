# AI世界大冒险：数字素养守护者
## Development Plan (Cursor Executable)

---

# 1. Project Overview

## Goal
Build a lightweight educational platformer game using Phaser where players learn digital literacy by completing AI-related mini-games.

Target users: Grade 3–4 primary school students.

Platform: Web (H5)
Engine: Phaser 3
Orientation: Landscape (horizontal platformer)

Core Loop:
Explore → Talk to NPC → Enter Mini Game → Gain Ability → Unlock Next Area

---

# 2. Requirements

## Functional Requirements

### Player
- Move left/right
- Jump
- Collision detection
- Interact with NPC (press key)

### World
- Side-scrolling platformer map
- 3 zones (levels)
- NPC triggers mini-games
- Basic enemies (AI monsters)

### Mini Games (3 types)

#### MG1: AI Image Detection
- 3x3 grid
- Player selects AI-generated images
- Immediate feedback

#### MG2: Message Judgement
- Chat-style UI
- Player chooses Trustworthy / Suspicious

#### MG3: Final Mixed Challenge
- 3 quick tasks:
  - image judgement
  - text judgement
  - matching task

### Progression
- XP gained after mini-games
- Unlock next zone
- Ability unlock system:
  - Magnifier (hint)
  - Shield (one mistake allowed)

---

## Non-Functional Requirements

- Runs smoothly in browser
- Simple UI for children
- Minimal asset size
- Scene transitions < 1s
- Modular mini-game architecture

---

# 3. Technical Stack

- Phaser 3
- ES6 JavaScript
- Scene-based architecture
- Asset loading via Phaser Loader

Folder Structure:

src/
  scenes/
  entities/
  ui/
  minigames/
  data/
  assets/

---

# 4. Game Design

## Scene Architecture

BootScene
↓
WorldScene
↓
MiniGameScene
↓
ResultScene
↓
Back to WorldScene

---

## Scene Responsibilities

### BootScene
- preload assets
- start WorldScene

### WorldScene
- player movement
- physics
- NPC interaction
- enemy spawning
- zone management

### MiniGameScene
- load mini-game dynamically
- handle scoring
- emit completion event

### ResultScene
- show feedback
- grant XP
- unlock ability

---

## Player Abilities

| Ability | Effect |
|---|---|
| Magnifier | highlight correct option |
| Shield | ignore one wrong answer |

Abilities stored in PlayerState.

---

## NPC Interaction Flow

Player overlaps NPC →
Press interact key →
Pause world →
Launch MiniGameScene

---

# 5. Data Models

## PlayerState
{
xp: number,
abilities: {
magnifier: boolean,
shield: boolean
},
completedLevels: number[]
}


---

## MiniGameConfig
{
id: string,
type: "image" | "text" | "mixed",
data: object
}

---

# 6. UI Design Principles

- Large buttons
- Minimal text
- Cartoon style
- Clear feedback colors:
  - Green = correct
  - Red = retry

---

# 7. TODO Roadmap (Execution Order)

## Phase 1 — Project Setup
- [ ] Initialize Phaser project
- [ ] Create basic folder structure
- [ ] Add BootScene
- [ ] Implement scene switching

---

## Phase 2 — Platformer Core
- [ ] Create Player class
- [ ] Add movement + jump physics
- [ ] Add platforms
- [ ] Camera follow player
- [ ] Basic enemy placeholder

---

## Phase 3 — NPC System
- [ ] NPC entity class
- [ ] Interaction detection
- [ ] Dialogue popup UI
- [ ] Trigger MiniGameScene

---

## Phase 4 — Mini Game Framework
- [ ] Generic MiniGameScene loader
- [ ] Event system (complete/fail)
- [ ] ResultScene transition

---

## Phase 5 — Mini Game 1 (Image Grid)
- [ ] Grid layout
- [ ] Click selection
- [ ] Correctness check
- [ ] Feedback animation

---

## Phase 6 — Mini Game 2 (Text Judge)
- [ ] Chat UI
- [ ] Choice buttons
- [ ] Answer validation

---

## Phase 7 — Mini Game 3 (Final Challenge)
- [ ] Combine tasks
- [ ] Timer system
- [ ] Score calculation

---

## Phase 8 — Progression System
- [ ] XP system
- [ ] Ability unlock logic
- [ ] Save PlayerState

---

## Phase 9 — Polish
- [ ] Sound effects
- [ ] Simple animations
- [ ] UI transitions
- [ ] Tutorial prompts

---

# 8. Definition of Done

Game is complete when:

- Player can finish all 3 zones
- All mini-games playable
- XP progression works
- Abilities affect gameplay
- Runs in browser without errors

---

# 9. Future Extensions (Optional)

- AI-generated NPC dialogue
- Leaderboard
- Difficulty scaling
- Mobile touch controls