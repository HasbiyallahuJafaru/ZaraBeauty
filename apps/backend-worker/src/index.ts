import { DurableObject } from "cloudflare:workers"

const PORT = 9000
const SIGTERM = 15
const INACTIVITY_MS = 60 * 60 * 1000
const BOOT_DEADLINE_MS = 3 * 60 * 1000
const STOP_DEADLINE_MS = 20 * 1000

// The backend cannot run safely without these, so the Worker refuses to start
// the container until they are all set.
const REQUIRED = [
  "DATABASE_URL",
  "REDIS_URL",
  "JWT_SECRET",
  "COOKIE_SECRET",
  "PAYSTACK_SECRET_KEY",
  "STOREFRONT_URL",
  "STORE_CORS",
  "ADMIN_CORS",
  "AUTH_CORS",
  "S3_BUCKET",
  "S3_ENDPOINT",
  "S3_FILE_URL",
  "S3_ACCESS_KEY_ID",
  "S3_SECRET_ACCESS_KEY",
] as const

const OPTIONAL = ["GLOBALPAY_API_KEY", "AUTH_MFA_ENCRYPTION_KEY"] as const

type Settings = Partial<
  Record<(typeof REQUIRED)[number] | (typeof OPTIONAL)[number], string>
>

type WorkerEnv = Settings & {
  MEDUSA: DurableObjectNamespace<MedusaContainer>
  VERSION: WorkerVersionMetadata
}

const containerEnv = (env: WorkerEnv) => {
  const missing = REQUIRED.filter((name) => !env[name])
  if (missing.length) {
    throw new Error(`Missing settings: ${missing.join(", ")}`)
  }
  const values: Record<string, string> = {}
  for (const name of [...REQUIRED, ...OPTIONAL]) {
    const value = env[name]
    if (value) {
      values[name] = value
    }
  }
  return values
}

/*
 * Runs the one Medusa container. There is a single instance, because it also
 * does the background work (events, workflows, scheduled jobs).
 */
export class MedusaContainer extends DurableObject<WorkerEnv> {
  private ready?: Promise<void>

  constructor(ctx: DurableObjectState, env: WorkerEnv) {
    super(ctx, env)
    const container = ctx.container
    if (container?.running) {
      void ctx.blockConcurrencyWhile(() =>
        container.setInactivityTimeout(INACTIVITY_MS)
      )
    }
  }

  async fetch(request: Request): Promise<Response> {
    try {
      await this.ensureReady()
    } catch (error) {
      console.error("Backend is not available", error)
      return Response.json(
        { message: "The shop is starting up. Please try again in a minute." },
        { status: 503, headers: { "Retry-After": "30" } }
      )
    }

    const url = new URL(request.url)
    const headers = new Headers(request.headers)
    // Medusa only sends its login cookie when it knows the visitor used HTTPS.
    headers.set("X-Forwarded-Proto", url.protocol.replace(":", ""))
    headers.set("X-Forwarded-Host", url.host)
    url.protocol = "http:"
    url.host = "container"

    return this.container.getTcpPort(PORT).fetch(
      new Request(url, {
        method: request.method,
        headers,
        body: request.body,
        redirect: "manual",
      })
    )
  }

  async ensureReady(): Promise<void> {
    if (!this.container.running) {
      this.ready = undefined
    }
    this.ready ??= this.boot().catch((error) => {
      this.ready = undefined
      throw error
    })
    return this.ready
  }

  private get container() {
    if (!this.ctx.container) {
      throw new Error("No container is configured")
    }
    return this.ctx.container
  }

  private async boot() {
    const container = this.container
    const env = containerEnv(this.env)
    const version = this.env.VERSION.id

    // A deploy or a changed secret makes a new Worker version, but leaves the
    // old container running. Replace it. An empty image means still starting.
    const info = await container.inspect()
    if (info && info.image !== "" && info.labels.version !== version) {
      await this.stop()
    }

    if (!container.running) {
      container.start({
        image: container.images.medusa,
        instance: "standard-1",
        enableInternet: true,
        env,
        labels: { version },
      })
      this.ctx.waitUntil(
        container.monitor().then(
          () => console.warn("Container stopped"),
          (error) => console.error("Container failed", error)
        )
      )
    }
    await container.setInactivityTimeout(INACTIVITY_MS)
    await this.waitUntilHealthy()
  }

  private async waitUntilHealthy() {
    const port = this.container.getTcpPort(PORT)
    const deadline = Date.now() + BOOT_DEADLINE_MS
    while (Date.now() < deadline) {
      if (!this.container.running) {
        throw new Error("The container stopped while starting")
      }
      try {
        const response = await port.fetch("http://container/health")
        await response.body?.cancel()
        if (response.ok) {
          return
        }
      } catch {
        // Not listening yet.
      }
      await scheduler.wait(500)
    }
    throw new Error("The container did not become healthy in time")
  }

  private async stop() {
    const container = this.container
    const stopped = container.monitor().catch(() => undefined)
    container.signal(SIGTERM)
    await Promise.race([stopped, scheduler.wait(STOP_DEADLINE_MS)])
    if (container.running) {
      await container.destroy()
    }
  }
}

// Close to Nigeria's main internet routes, and to a Neon database in Europe.
const backend = (env: WorkerEnv) =>
  env.MEDUSA.getByName("main", { locationHint: "weur" })

export default {
  fetch: (request, env) => backend(env).fetch(request),

  // Keeps the container running, and starts it again if it ever stops.
  scheduled: (_event, env) => backend(env).ensureReady(),
} satisfies ExportedHandler<WorkerEnv>
