import { createORPCClient } from "@orpc/client"
import { RPCLink } from "@orpc/client/fetch"
import type { RouterClient } from "@orpc/server"
import { expect, test } from "@playwright/test"
import type { AppRouter } from "@template/api/router"

const API = process.env.API_BASE_URL ?? "http://localhost:3001"
const PASSWORD = process.env.AUTH_SECRET ?? "dev-secret-do-not-use-in-prod"

test("todos page lists a new todo in the table and toggles it", async ({ page }) => {
  const anon: RouterClient<AppRouter> = createORPCClient(new RPCLink({ url: `${API}/rpc` }))
  const { token } = await anon.auth.login({ password: PASSWORD })
  await page.addInitScript(value => localStorage.setItem("auth.token", value), token)

  const title = `table todo ${Date.now()}`
  await page.goto("/todos")
  await expect(page.getByRole("columnheader", { name: "Title" })).toBeVisible()

  await page.getByPlaceholder("new todo").fill(title)
  await page.getByRole("button", { name: "add" }).click()

  const row = page.getByRole("row", { name: title })
  await expect(row).toBeVisible()
  await row.getByRole("checkbox").click()
  await expect(row.getByRole("checkbox")).toBeChecked()
})
