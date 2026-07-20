# 011 Tracker - Architecture

## Overview

011 Tracker is currently built as a single-page React application.

The main application logic currently lives inside `src/app.tsx`.

The application is fully functional and should be improved gradually by extracting modules instead of rewriting the application.

---

## Current Structure

Main UI:
- Header
- Dashboard
- Habit Grid
- Charts
- Statistics
- Achievements
- Mental State
- Settings

Main Logic:
- Habit CRUD
- Calendar Engine
- Progress Calculation
- Statistics
- Authentication
- Firebase Sync
- Theme Engine

---

## Important Files

src/
- app.tsx (Main application)
- components/ (Future modular components)
- lib/ (Utilities)
- hooks/ (Future custom hooks)

---

## Current State

The current app is approximately 2500+ lines inside app.tsx.

This is intentional for now.

Future development should gradually split the code into smaller modules.

Never rewrite everything at once.

---

## Refactoring Strategy

Preferred order:

1. Components
2. Hooks
3. Utilities
4. Firebase services
5. Charts
6. Dashboard sections

Each refactor must preserve functionality.

---

## AI Rules

AI must never:

- Rewrite the whole application.
- Replace app.tsx completely.
- Break Firebase integration.
- Remove existing features.
- Change UI without permission.

AI should:

- Make small incremental improvements.
- Preserve behavior.
- Keep the project stable.