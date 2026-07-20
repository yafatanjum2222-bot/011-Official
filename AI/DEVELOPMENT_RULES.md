# 011 Tracker - Development Rules

## Purpose

These rules define how AI assistants should modify the project.

Every AI must read these rules before making changes.

---

# Rule 1

Understand the project before writing code.

Never guess.

Always analyze existing code first.

---

# Rule 2

Never rewrite the whole application.

Make only the requested changes.

---

# Rule 3

Preserve existing functionality.

If a feature already works, do not replace it.

Improve it only when requested.

---

# Rule 4

Never redesign the interface unless explicitly instructed.

Maintain the current visual identity.

---

# Rule 5

Do not modify Firebase Authentication or Firestore logic unless requested.

These systems are considered stable.

---

# Rule 6

Prefer small commits.

Small changes are safer than large rewrites.

---

# Rule 7

When adding features:

• reuse existing code

• reuse existing components

• reuse existing theme system

• reuse existing animations

---

# Rule 8

Avoid duplicate code.

Extract reusable logic whenever practical.

---

# Rule 9

Keep TypeScript types correct.

Avoid using "any" unless absolutely necessary.

---

# Rule 10

Never remove user data.

Never reset Firebase.

Never change database structure without permission.

---

# Rule 11

Every change must preserve:

• Dashboard

• Habit Grid

• Charts

• Statistics

• Authentication

• Cloud Sync

• Achievements

• Theme Engine

---

# Rule 12

If the requested feature could break existing functionality,

stop,

explain the risk,

and suggest a safer implementation.

---

# Rule 13

When refactoring,

do it incrementally.

Never refactor more than one logical section at a time.

---

# Final Rule

The highest priority is stability.

A working project is always better than a perfect rewrite.