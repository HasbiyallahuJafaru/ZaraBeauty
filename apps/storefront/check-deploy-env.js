/*
 * Stops a deploy whose settings still point at this computer. They are built
 * into the site, so a wrong value would only show up as a broken live shop.
 */
const nextPath = require.resolve("next/package.json")
const { loadEnvConfig } = require(
  require.resolve("@next/env", { paths: [nextPath] })
)

loadEnvConfig(__dirname, false)

const problems = [
  "NEXT_PUBLIC_MEDUSA_BACKEND_URL",
  "NEXT_PUBLIC_BASE_URL",
].filter((name) => {
  const value = process.env[name] || ""
  return !value.startsWith("https://") || value.includes("localhost")
})

if (problems.length) {
  console.error(
    `Not deploying: ${problems.join(" and ")} must be a live https:// address.\n` +
      "Set it in apps/storefront/.env.production.local (see DEPLOY.md)."
  )
  process.exit(1)
}
