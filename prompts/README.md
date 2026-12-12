# AI chat history

This folder holds the raw AI chat history for this assessment, exported exactly as the tool produced it.

## Contents

| File | Tool | Covers |
|---|---|---|
| [2026-12-12-024853-this-session-is-being-continued-from-a-previous-c.txt](2026-12-12-024853-this-session-is-being-continued-from-a-previous-c.txt) | Claude Code (Claude Opus 5.5), exported with `/export` | Final stage: test report, README, deployment and pre-submission checks |

## Integrity

- **Raw.** Nothing was added, reworded or reordered.
- **Redacted, and nothing else.** Credentials, personal information (such as email addresses) and local file paths were removed. Each redaction is visible as a `<placeholder>` in the text.
- **Compaction.** Claude Code compacts long conversations to fit the model's context. The export starts with Claude Code's own automatic summary of the earlier work, then continues word for word. That summary is the tool's output, not a hand-written one.

## How to read the log

- Lines beginning with `>` are my prompts.
- Lines beginning with `●` are the assistant's replies and actions.
- `⎿` lines are tool results: commands run, files read or edited, test output.

## How the AI was used

The full account is in [My AI usage](../README.md#my-ai-usage) in the main README. In short:

1. **I set direction and constraints:** stack, scope, commit conventions, what to defer (payments), and quality bars (a professional UI, no secrets in outputs).
2. **The assistant worked test-first.** It wrote failing tests, committed them, made them pass, refactored, and committed each step separately.
3. **Every claim was verified against reality:** test suites, coverage runs, type checks, builds, and a real browser against the deployed app.
4. **I reviewed and corrected the output.** For example, I asked for a more professional UI, chose when to add payments, and supplied server access for deployment.
