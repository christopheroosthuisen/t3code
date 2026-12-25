import { TrimmedNonEmptyString } from "@t3tools/contracts/baseSchemas";
import {
  OrchestratorMcpFailure,
  type OrchestratorMcpDelegateTaskInput,
} from "@t3tools/contracts/orchestratorMcp";
import { ProviderInstanceId } from "@t3tools/contracts/providerInstance";
import * as Effect from "effect/Effect";
import * as Schema from "effect/Schema";

export const SwarmInput = Schema.Struct({
  batchId: TrimmedNonEmptyString.check(Schema.isMaxLength(128)),
  workers: Schema.Array(
    Schema.Struct({
      providerInstanceId: ProviderInstanceId,
      task: TrimmedNonEmptyString.check(Schema.isMaxLength(119_500)),
    }),
  ).check(Schema.isMinLength(1), Schema.isMaxLength(12)),
});

export function launchSwarm<A>(
  input: typeof SwarmInput.Type,
  eligible: ReadonlySet<string>,
  launch: (request: OrchestratorMcpDelegateTaskInput) => Effect.Effect<A, OrchestratorMcpFailure>,
) {
  const ids = input.workers.map((w) => w.providerInstanceId);
  if (new Set(ids).size !== ids.length || ids.some((id) => !eligible.has(id))) {
    return Effect.fail(
      new OrchestratorMcpFailure({
        code: "invalid_request",
        message:
          "Choose each eligible provider instance at most once. Refresh orchestrator_capabilities.",
      }),
    );
  }
  return Effect.forEach(
    input.workers,
    ({ providerInstanceId, task }) =>
      launch({
        task:
          "Swarm worker. Work only on your assignment. Do not delegate or publish. Commit intended edits locally and report the commit, tests and unresolved issues.\n\n" +
          task,
        target: { providerInstanceId },
        isolation: "worktree",
        mode: "async",
        clientRequestId: "swarm:" + input.batchId + ":" + providerInstanceId,
      }).pipe(
        Effect.match({
          onFailure: (error) => ({ providerInstanceId, error: error.message }),
          onSuccess: (result) => ({ providerInstanceId, result }),
        }),
      ),
    { concurrency: 6 },
  );
}
