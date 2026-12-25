import { ProviderDriverKind } from "@t3tools/contracts/providerInstance";
import { expect, it } from "vite-plus/test";
import { formatOutgoingPrompt } from "./ChatView.logic";

const send = (text: string) =>
  formatOutgoingPrompt({
    text,
    provider: ProviderDriverKind.make("codex"),
    model: null,
    models: [],
    effort: null,
  });

it("only expands a leading swarm command with a goal", () => {
  expect(send(" /swarm  Build A\nand B")).toContain("swarm_start");
  expect(send("/swarm Build A\nand B")).toMatch(/Build A\nand B$/);
  expect(send("/swarm")).not.toContain("swarm_start");
  for (const text of ["explain /swarm", "/swarming", "normal message"])
    expect(send(text)).toBe(text);
});
