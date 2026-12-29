// The review screen warns when no agent will read what the operator sends:
// none waits on the item, and it left no wake command.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, type Hub, isolated, test } from "./hub";

test("test hubs inherit the tool path without the caller's wake or wait settings", () => {
  const env = isolated({
    PATH: "bin",
    T3CODE_THREAD_ID: "thread",
    T3CODE_CLI_PATH: "t3",
    T3CODE_HOME: "home",
    CODEX_THREAD_ID: "thread",
    CLAUDECODE: "1",
    CLAUDE_PID: "1",
    CLAUDE_CODE_SESSION_ID: "session",
    CLAUDE_CODE_ENTRYPOINT: "sdk-cli",
  });
  expect(env.PATH).toBe("bin");
  expect(
    Object.keys(env).filter((key) => /^(T3CODE|CODEX|CLAUDE)/.test(key)),
  ).toEqual([]);
});

function submitChange(hub: Hub) {
  const app = hub.project("app");
  app.seed({ "login.rs": "fn login() {}\n" });
  app.submit("work", "Add login", {
    "login.rs": "fn login(password: &str) {}\n",
  });
  return app;
}

test("an item no agent waits on warns that feedback stays here", async ({
  page,
  hub,
}) => {
  submitChange(hub);
  await page.goto(`${hub.url}#/items/app%231`);

  const away = page.getByRole("region", { name: "No agent" });
  await expect(away).toBeVisible();
  await expect(away.getByText("mg resume app#1")).toBeVisible();

  // An agent's wait clears it as it starts, without a reload.
  hub.wait("app#1");
  await expect(away).toHaveCount(0);
});

test("an item with a wake command doesn't warn", async ({ page, hub }) => {
  const app = submitChange(hub);
  // A submit at the same commit adds no revision, but records the wake.
  hub.mg(["submit", "--wake", "true"], app.dir);
  await page.goto(`${hub.url}#/items/app%231`);

  await expect(page.getByRole("region", { name: "app#1" })).toBeVisible();
  await expect(page.getByText("Add login").first()).toBeVisible();
  await expect(page.getByRole("region", { name: "No agent" })).toHaveCount(0);
});

test("a closed item doesn't warn", async ({ page, hub }) => {
  submitChange(hub);
  hub.mg(["abandon", "app#1", "--reason", "Not needed"]);
  await page.goto(`${hub.url}#/items/app%231`);

  await expect(page.getByText("Abandoned").first()).toBeVisible();
  await expect(page.getByRole("region", { name: "No agent" })).toHaveCount(0);
});

test("a merging item warns above the diff, with no review bar to hold it", async ({
  page,
  hub,
}) => {
  const app = hub.project("app");
  app.seed({ README: "hello\n" });
  app.submit("login", "Add login", { "src/login.rs": "fn login() {}\n" });
  // An edit on the checked-out target holds the merge, which stays Merging.
  app.seed({ NOTES: "notes\n" });
  writeFileSync(join(app.dir, "README"), "edited\n");
  await page.goto(`${hub.url}#/items/app%231`);
  const screen = page.getByRole("region", { name: "app#1" });
  await page.getByRole("button", { name: "Approve & merge" }).click();

  await expect(
    screen.getByRole("region", { name: "Merge held" }),
  ).toBeVisible();
  await expect(page.getByRole("form", { name: "Review" })).toHaveCount(0);
  const away = screen.getByRole("region", { name: "No agent" });
  await expect(away.getByText("mg resume app#1")).toBeVisible();
});
