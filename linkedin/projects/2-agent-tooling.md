# Running a team of AI coding agents: orchestration tooling in Rust

- Skills: Rust, PostgreSQL, Linux, CI/CD, Claude Code
- Associated with: none
- Link: https://jxsavage.github.io/portfolio/agents/

## Description

A Rust CLI (about 35k lines) that runs many Claude Code agents working in parallel on one codebase, across two machines. Each agent works in its own branch and worktree.
• Two machines: builds, tests and long-running jobs are routed between a workstation and a second build server over SSH. Heavy test suites, mutation testing and timed performance runs go to the server; anything linking the game engine is built on the workstation, and its test binaries are shipped over to run there. The server installs the exact Rust version a commit pins, if it doesn't already have it, and a server that's busy or gives no verdict hands the run back to the workstation.
• Shared build pool: jobserver tokens, RAM-disk build folders and memory guards, so a dozen agents build in parallel on one workstation.
• Jobs ledger in PostgreSQL: every build, test and agent lane on both machines, with alarms for starved, stalled or orphaned work and for a backlog on the server.
• Merge door: work merges into an integration branch on fast tests for what it touched. The full gate, mutation testing and adversarial "attack" reviews run once at promotion. A red build is bisected to the lane that caused it.
• Usage and CPU budgets: a heartbeat enforces them, and cores can be reserved for a person using the machine.
