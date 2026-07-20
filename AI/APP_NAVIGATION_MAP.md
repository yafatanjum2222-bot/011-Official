# 011 Tracker — App.tsx Navigation Map

## Purpose

This document helps AI locate major systems inside App.tsx without reading the entire file.

---

# High-Level Structure

App.tsx contains the following major systems:

1. Imports
2. Constants
3. Type Definitions
4. Theme Engine
5. Firebase Initialization
6. Authentication
7. Local Storage
8. Firestore Sync
9. Habit Engine
10. Habit CRUD
11. Statistics Engine
12. Daily Progress
13. Weekly Progress
14. Monthly Progress
15. Achievement Engine
16. Mental State Engine
17. Calendar Engine
18. Settings Engine
19. Theme Settings
20. Animation Settings
21. Dashboard Layout
22. Charts
23. Habit Grid
24. Dialogs
25. Modals
26. Render()

---

# AI Development Rule

Before changing App.tsx:

- Locate the related system.
- Modify only that system.
- Do not rewrite unrelated code.
- Preserve UI and functionality.

---

# Long-Term Goal

App.tsx will gradually become smaller by extracting logic into modules.

This process must never change:

- UI
- Firebase
- Authentication
- User Experience
- Existing Features