# Instructions for coding agents

Start with `AGENTS.md` in the root folder. It has the hard rules and says which of these files your task needs. Don't read them all.

| File | What it's for |
|---|---|
| `state.md` | What is true today, what is unfinished, and the traps |
| `ui.md` | Strict rules for anything people see |
| `security.md` | Strict rules for sign-in, permissions, keys and payments |
| `recipes.md` | Steps for common jobs, each with an example to copy |
| `writing-code.md` | What good code looks like here, per language |
| `how-to-think.md` | How to go from a request to a tested result |
| `mistakes.md` | Real mistakes made here, and what to do instead |
| `checklists.md` | What must be true before you say a change is done |
| `working-with-the-maintainer.md` | Permissions, hand-overs and how to report |

`make rules` checks what a machine can check. When an agent makes the same mistake twice, add a check to `scripts/rules.ts`
if you can, and a line in `mistakes.md` if you can't.

Plans that aren't public are in `.hstack/docs/` on the maintainer's computer. Git ignores that folder.
