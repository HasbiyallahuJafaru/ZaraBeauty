// Builds every Sculta model into public/models. Usage, from apps/storefront:
//   node models/build.mjs   (set SCULTA if the program is somewhere else)
import { execFileSync } from "node:child_process"
import { readdirSync } from "node:fs"
import { join } from "node:path"

const sculta =
  process.env.SCULTA ?? join(process.env.LOCALAPPDATA ?? "", "Programs/sculta/sculta.exe")

for (const file of readdirSync("models").filter((f) => f.endsWith(".sculta"))) {
  const out = `public/models/${file.replace(".sculta", ".glb")}`
  execFileSync(sculta, ["eval", "--strict", "--scene", "--out", out, `models/${file}`], { stdio: "inherit" })
  execFileSync(process.execPath, ["models/quantize.mjs", out], { stdio: "inherit" })
}
