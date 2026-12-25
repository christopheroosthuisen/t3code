# Swarm Mode

Run the web client and server from this branch together. In a Git project with a committed base, choose a lead with T3 orchestration tools enabled. Type `/swarm` followed by a goal in the composer.

    /swarm Implement CSV export. Split the parser, download UI and tests across workers. Run the combined tests.

The command expands into visible instructions for the lead. The lead plans assignments and calls `swarm_start`. By default it is asked to use all eligible instances. Limit the providers in your goal if needed. Each worker can receive project code and consume its own provider quota. Never include secrets in the brief.

The server checks the full batch against project capabilities before launching. Each instance gets at most one assignment per batch. Up to six launch operations run concurrently for a batch of up to twelve workers. Active workers may exceed six. Each starts in a separate worktree at the parent commit, without local edits. The existing delegated task controls show progress and allow cancellation.

Launch failures are reported individually. To retry a transport failure, reuse the same batch ID and assignments. Use a new ID for a new wave. Review worker changes before accepting them. The lead is instructed to combine successful commits on a local branch and run tests. Planning, review and integration depend on the lead model. There is no automatic merge to the default branch.

## Smoke test

Use a disposable repository with a clean commit and two eligible instances. Request separate documentation edits to two files. Verify distinct child worktrees, two returned task IDs, unchanged default branch and both edits on the integration branch. Repeat with a disabled instance and verify the server rejects the invalid batch before starting work.
