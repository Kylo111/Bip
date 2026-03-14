---
description: Mandatory agent rules – injected passively into every session. Violations are unacceptable.
---

# Agent Rules – Watch Wake Project

## 1. No Auto-Testing / No Auto-Building (Stack Trace Bloat Protection)

> **ABSOLUTE BAN.** After generating or modifying code, the agent MUST NOT autonomously run:
> - `npm test`, `jest`, or any test runner
> - `zeus build`, `zeus preview`, or any Zeus CLI command
> - `./gradlew build`, `./gradlew assembleDebug`, or any Gradle command
> - Any other build/compile/lint script

**Rationale:** A single compilation error produces thousands of lines of stack traces. Loading this into the context window **overwrites the Prime Directives and architectural constraints**, causing catastrophic context destruction.

**Rule:** Always wait for **explicit human authorization** before executing anything in the terminal. The agent generates code and explains what to run – the human decides when to run it.

---

## 2. Single Source of Truth (CODEBASE_MAP.md)

> Before planning, refactoring, or writing any code, the agent **MUST read** `.agents/workflows/CODEBASE_MAP.md`.

**Rationale:** Working in a multi-component repo (watch + server) causes structural flattening – the agent loses track of which file belongs to which runtime (watch vs. phone vs. Android server).

**Rule:** Never guess file paths, module locations, or component relationships. Always consult the map first.

---

## 3. Rules Over Skills (100% Injection Rate)

> Critical project constraints **MUST live in `rules/`** (or this file), never hidden in `skills/`.

**Rationale:** Skills use Progressive Disclosure (agent must actively look for them), which has up to 56% failure rate. Rules are injected passively = 100% effective.

**Rule:** Architecture constraints, "Don't Break This" lists, and project conventions always go into rules files.

---

## 4. Session Compression (No Giant Threads)

> Do not conduct extended development within a single conversation thread.

**Rationale:** Long natural-language conversations bloat token usage, pushing out critical system instructions.

**Rule:** Fragment work using the `/plan` → `/execute` → `/summarize` cycle. After `/summarize`, start a fresh thread with `/resume` to reset the context window with clean, compressed state.

---

## 5. No API Hallucination (Context7-First)

> The agent **MUST NOT guess** API signatures for Zepp OS, Android, Room, or any external library.

**Rationale:** Hallucinated APIs cause silent bugs that waste entire debugging sessions. Web search fills context with junk HTML.

**Rule:**
1. **Always use Context7 MCP** to retrieve documentation before writing API calls.
2. If Context7 has no data, **stop and ask the human** for a documentation snippet.
3. Never fall back to free-form web search for API signatures.

---

## 6. Project-Specific Constraints

### Zepp OS Watch App
- **Target API**: v4.0 only (do not mix v3/v5 APIs)
- **Entry point**: `app.js` → sets alarm for `app-service/index.js` at 23:50
- **BLE Protocol version**: 1 (`utils/config/ble-protocol.js`)
- **Side Service endpoint**: `http://localhost:8080/api/messages`

### Android Server
- **FGS type**: `connectedDevice` (required for Android 15+)
- **Database**: Room with single `messages` table
- **Package**: `com.watchbridge`
- **Auto-start**: via `BootReceiver`

### Testing
- **JS tests**: Jest with ESM (`node --experimental-vm-modules`)
- **Android tests**: Manual via ADB / Android Studio
- **NEVER run tests automatically** – see Rule 1
