# mergegate

mergegate is a local, agent-operated code review hub: coding agents submit work through the `mg` CLI, the operator reviews it in a local UI with files ordered by importance, and feedback flows straight back to the agents, with GitHub or plain git underneath.

Commits and PRs carry only the operator's authorship: no AI co-author trailers, session links, or mentions of models, agents, or AI tools in commit messages or PR descriptions.

## This repo is public

Everything that reaches GitHub stays public in history: code, tests, docs, branch names, every commit and its message, the item's title (the pull request's title and the squash commit's subject), and the guide (the pull request's description and the squash commit's body). Keep these out of all of them:

- secrets, tokens and credential file contents;
- real home and temp paths, machine names, tailnet hostnames and tailnet IPs. Write repo-relative paths, and in tests use `/Users/op`, `<name>.tail0.ts.net`, `100.64.0.N` and `acme/app`;
- session IDs and links, and quotes from private sessions, chats or calls;
- other people's names attached to their plans, opinions or internal discussions, and private repositories, branches or commits;
- quotes of, or citations to, private guides and rules. Say what the change does and why on its own terms;
- hub logs, databases and other raw dumps.

Before submitting, write the branch's commits to a file with `git log -p mergegate/<target>..HEAD --output=<file>`, run `grep -nE '/Users/|/var/folders/|/tmp/|~/|\.ts\.net|100\.[0-9]+\.[0-9]+\.[0-9]+' <file> <guide>`, and read the title. No output means clean; a hit on a fictional placeholder is fine.

## Working

- Run checks with `.claude/scripts/check.sh` (usage at its top), not cargo directly.
- Tests that start a hub or a local server need to bind a loopback port. In a sandbox that blocks this, request loopback access on the first run, including for filtered tests that start a server.
- Verify behavior with the smallest check that would catch a regression. Test business behavior without mocking internal modules; use fakes at ports for external systems. Support performance claims with a baseline and measurements.
- Ship work with the `ship` skill: it submits through mergegate, where the hub opens the GitHub PR, and follows the `mergegate` skill's review loop until the work is merged.

## Code

- Organize by feature: one module per command, route group or table, so a new feature adds files instead of growing shared ones. Split a slice into layers only once it is too big on its own.
- Extract a distinct responsibility when it reduces coupling or gives that responsibility a clear home, even if the resulting module is small.
- No catch-all files (`utils`, `helpers`, `types`, one big router or `lib.rs`) that every change appends to. A module root declares its children and wires them; the work lives in them.
- Validate untrusted data at system boundaries and trust established internal invariants. Handle expected domain and I/O failures without defensive checks for hypothetical internal states.
- Model valid states through types and data structures rather than scattered conditions; make invalid combinations unrepresentable where practical.
- Unit tests live in a file next to the code, never inline: `foo.rs` ends with `#[cfg(test)] #[path = "foo_tests.rs"] mod tests;`, so they stay a child module with access to private items. Tests through the public surface go in the crate's `tests/`, in one target per crate: a module of `tests/<name>/main.rs`, as in `crates/cli/tests/cli/`, since every file directly under `tests/` links the crate's dependencies again and runs after the others.
- Comments say what the code can't: why, invariants, races, and a `SAFETY:` note on every `unsafe`. Don't restate the code.
