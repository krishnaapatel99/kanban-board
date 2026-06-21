import { test, expect } from "@playwright/test";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fixturesDir = path.join(__dirname, "fixtures");

async function resetBoard(request) {
  const response = await request.post("http://localhost:5010/api/test/reset");
  expect(response.ok()).toBeTruthy();
}

async function waitForBoard(page) {
  await page.goto("/");
  await expect(page.getByText("Real-time Kanban Board")).toBeVisible();
  await expect(page.getByText(/Loading tasks/)).not.toBeVisible();
}

async function createTask(page, title, { priority = "Low", category = "Feature" } = {}) {
  await page.getByPlaceholder("New task title").fill(title);
  await page.getByLabel("Priority").selectOption(priority);
  await page.getByLabel("Category").selectOption(category);
  await page.getByRole("button", { name: "Add Task" }).click();
  await expect(page.locator(".task-card", { hasText: title })).toBeVisible();
}

async function dragTaskToColumn(page, title, columnId) {
  const card = page.locator(".task-card", { hasText: title });
  const targetColumn = page.locator(`[data-column-id="${columnId}"]`);

  await expect(card).toBeVisible();
  await card.locator(".task-card__drag-handle").dragTo(targetColumn, {
    targetPosition: { x: 120, y: 130 },
  });
  await expect(targetColumn.locator(".task-card", { hasText: title })).toBeVisible();
}

test.beforeEach(async ({ request }) => {
  await resetBoard(request);
});

test("user can create a task and see it in To Do", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E create ${Date.now()}`;
  await createTask(page, taskTitle, { priority: "High", category: "Bug" });

  const todoColumn = page.locator('[data-column-id="todo"]');
  await expect(todoColumn.getByText(taskTitle)).toBeVisible();
  await expect(todoColumn.getByText("High")).toBeVisible();
  await expect(todoColumn.getByText("Bug")).toBeVisible();
});

test("user can drag and drop a task between columns", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E move ${Date.now()}`;
  await createTask(page, taskTitle);
  await dragTaskToColumn(page, taskTitle, "in-progress");

  await expect(page.locator('[data-column-id="todo"]')).toContainText("To Do (0)");
  await expect(page.locator('[data-column-id="in-progress"]')).toContainText("In Progress (1)");
});

test("task counts and completion graph update as tasks move", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E chart ${Date.now()}`;
  await createTask(page, taskTitle);
  await expect(page.getByTestId("completion-percentage")).toHaveText(/0% complete \(1 task total\)/);

  await dragTaskToColumn(page, taskTitle, "done");

  await expect(page.locator('[data-column-id="done"]')).toContainText("Done (1)");
  await expect(page.getByTestId("completion-percentage")).toHaveText(/100% complete \(1 task total\)/);
});

test("user can edit priority and category dropdown values", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E dropdown ${Date.now()}`;
  await createTask(page, taskTitle, { priority: "Low", category: "Feature" });

  const card = page.locator(".task-card", { hasText: taskTitle });
  await card.getByRole("button", { name: `Edit ${taskTitle}` }).click();
  await page.getByLabel("Priority").selectOption("High");
  await page.getByLabel("Category").selectOption("Enhancement");
  await page.getByRole("button", { name: "Save Changes" }).click();

  await expect(card.getByText("High")).toBeVisible();
  await expect(card.getByText("Enhancement")).toBeVisible();
});

test("user can delete a task and see it removed", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E delete ${Date.now()}`;
  await createTask(page, taskTitle);
  await page.getByRole("button", { name: `Delete ${taskTitle}` }).click();

  await expect(page.getByText(taskTitle)).not.toBeVisible();
  await expect(page.locator('[data-column-id="todo"]')).toContainText("To Do (0)");
});

test("uploaded image files display a preview and stay attached to the task", async ({ page }) => {
  await waitForBoard(page);

  const taskTitle = `E2E upload ${Date.now()}`;
  const imagePath = path.join(fixturesDir, "test-image.png");

  await page.getByPlaceholder("New task title").fill(taskTitle);
  await page.getByLabel("Attach a file").setInputFiles(imagePath);
  await expect(page.getByRole("img", { name: "test-image.png" })).toBeVisible();
  await page.getByRole("button", { name: "Add Task" }).click();

  const card = page.locator(".task-card", { hasText: taskTitle });
  await expect(card.getByRole("img", { name: "test-image.png" })).toBeVisible();
});

test("invalid uploads show a validation error", async ({ page }) => {
  await waitForBoard(page);

  const invalidPath = path.join(fixturesDir, "invalid.txt");
  await page.getByLabel("Attach a file").setInputFiles(invalidPath);

  await expect(page.getByRole("alert")).toContainText("Unsupported file type");
});

test("a task created in one tab appears live in another tab", async ({ browser }) => {
  const contextA = await browser.newContext();
  const contextB = await browser.newContext();
  const pageA = await contextA.newPage();
  const pageB = await contextB.newPage();

  await waitForBoard(pageA);
  await waitForBoard(pageB);

  const taskTitle = `Live sync ${Date.now()}`;
  await createTask(pageA, taskTitle);

  await expect(pageB.getByText(taskTitle)).toBeVisible({ timeout: 5000 });

  await contextA.close();
  await contextB.close();
});

