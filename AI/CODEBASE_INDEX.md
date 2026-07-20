# 011 Tracker — Codebase Index

## Purpose

This document provides an index of the project's source code.

It helps AI quickly understand where each major feature is located without scanning the entire codebase.

---

# Main Files

## src/App.tsx

Status:
Primary application entry.

Responsibilities:
- Dashboard
- Habit Grid
- Charts
- Statistics
- Authentication
- Firebase Sync
- Theme Engine
- Calendar Engine
- Achievement System
- Mental State
- Settings
- Habit CRUD
- Cloud Sync
- Animations

Notes:

This file currently contains the majority of the application logic.

Future development should gradually extract logic into smaller modules without changing functionality.

---

## Future Modules

These modules will be created gradually.

- components/
- hooks/
- services/
- firebase/
- utils/
- types/
- constants/

No functionality should be rewritten during this process.

Only move code safely while preserving behavior.