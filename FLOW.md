# Workflow and architecture

```mermaid
flowchart TD
  Student --> Client["React board and controls"]
  Client --> API["FastAPI validation"]
  API --> Factory["Seeded game generator"]
  API --> Solver["Python strategy engine"]
  Factory --> Client
  Solver --> Frames["Frames and measurements"]
  Frames --> Client
  Client --> Record["Scored attempt"]
  Record --> DB["Local SQLite"]
  DB --> Guide["Mastery estimate"]
  Guide --> Client
```

The server supplies a starting board. The client stores manual moves in memory. It submits an explicit snapshot when a strategy is requested. Validation and algorithm dispatch occur in backend/core.py. Computation finishes before playback. Changing speed or scrubbing never changes a solver decision. Return to play restores the manual snapshot. A refresh resets an unfinished board.

```mermaid
sequenceDiagram
 participant U as Student
 participant C as Browser
 participant A as API
 participant S as Engine
 U->>C: Compare strategies
 C->>A: Board or seed
 A->>S: Same state per method
 S-->>A: Outcome and counters
 A-->>C: Comparison rows
 C-->>U: Table and export
```

Standalone Arena requests consecutive seeds, one request per trial. Embedded comparisons start from current manual state. The local profile path inserts a unique nickname and result key. The browser derives XP and mastery from returned events. No learning event comes from simply watching.

## Adventure path

Browser action → travel, investigate or fight → updated mission state → React scene and optional AI overlays. Browser checkpoints are local. A terminal win calls the common profile endpoint. The frozen end screen offers replay or another mission. See docs/ADVENTURES.md for details.
