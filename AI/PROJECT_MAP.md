# 011 Tracker - Project Map

## Project Structure

011 Tracker/

├── AI/
│
├── src/
│   ├── App.tsx
│   ├── firebase.ts
│   ├── main.tsx
│   ├── index.css
│   └── types.ts
│
├── assets/
│
├── electron/
│
├── server/
│
├── package.json
├── package-lock.json
├── vite.config.ts
├── tsconfig.json
├── firebase.ts
├── firestore.rules
└── README.md

---

## Folder Purposes

### AI/

Contains all AI documentation.

These files must be read before modifying code.

---

### src/

Main application source code.

Contains UI, business logic, Firebase integration, dashboard, charts, settings, authentication and all application behavior.

---

### assets/

Images, icons, fonts and static resources.

---

### electron/

Desktop application configuration.

---

### server/

Backend utilities if required.

---

## Important Files

### App.tsx

Main application.

Contains most UI and application logic.

Current architecture is intentionally preserved.

Future refactoring should be incremental.

---

### firebase.ts

Firebase configuration.

Authentication.

Firestore connection.

Cloud Sync.

---

### main.tsx

Application entry point.

---

### types.ts

Shared TypeScript types.

---

## Development Strategy

Do not replace large files.

Improve incrementally.

Keep compatibility.

Always preserve working functionality.