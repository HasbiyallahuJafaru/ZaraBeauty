import { loadEnv, defineConfig } from "@medusajs/framework/utils"

loadEnv(process.env.NODE_ENV || "development", process.cwd())

const storefrontUrl = process.env.STOREFRONT_URL
const databaseUrl = process.env.DATABASE_URL
const redisUrl = process.env.REDIS_URL || undefined
const isLocalDatabase = /[@/](localhost|127\.0\.0\.1)[:/]/.test(databaseUrl ?? "")

// With Redis, events, workflows and locks survive a restart. Without it (local
// development) Medusa falls back to its in-memory modules.
const redisModules = redisUrl
  ? [
      {
        resolve: "@medusajs/medusa/event-bus-redis",
        options: { redisUrl },
      },
      {
        resolve: "@medusajs/medusa/workflow-engine-redis",
        options: { redis: { redisUrl } },
      },
      {
        resolve: "@medusajs/medusa/locking",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/locking-redis",
              id: "locking-redis",
              is_default: true,
              options: { redisUrl },
            },
          ],
        },
      },
    ]
  : []

// Uploads go to Cloudflare R2 when a bucket is set, else to the local disk.
// A container's disk is wiped on every restart, so production needs the bucket.
const fileModules = process.env.S3_BUCKET
  ? [
      {
        resolve: "@medusajs/medusa/file",
        options: {
          providers: [
            {
              resolve: "@medusajs/medusa/file-s3",
              id: "s3",
              options: {
                file_url: process.env.S3_FILE_URL,
                access_key_id: process.env.S3_ACCESS_KEY_ID,
                secret_access_key: process.env.S3_SECRET_ACCESS_KEY,
                region: process.env.S3_REGION || "auto",
                bucket: process.env.S3_BUCKET,
                endpoint: process.env.S3_ENDPOINT,
                // R2 has no per-file ACLs.
                acl: false,
              },
            },
          ],
        },
      },
    ]
  : []

module.exports = defineConfig({
  projectConfig: {
    databaseUrl,
    ...(isLocalDatabase
      ? {}
      : {
          databaseDriverOptions: {
            connection: { ssl: { rejectUnauthorized: true } },
          },
        }),
    redisUrl,
    http: {
      storeCors: process.env.STORE_CORS!,
      adminCors: process.env.ADMIN_CORS!,
      authCors: process.env.AUTH_CORS!,
      jwtSecret: process.env.JWT_SECRET,
      cookieSecret: process.env.COOKIE_SECRET,
    },
  },
  modules: [
    ...redisModules,
    ...fileModules,
    {
      resolve: "@medusajs/medusa/payment",
      options: {
        // Provider IDs become pp_paystack_paystack and pp_globalpay_globalpay.
        providers: [
          {
            resolve: "./src/modules/paystack",
            id: "paystack",
            options: {
              secretKey: process.env.PAYSTACK_SECRET_KEY,
              storefrontUrl,
            },
          },
          {
            resolve: "./src/modules/globalpay",
            id: "globalpay",
            options: {
              apiKey: process.env.GLOBALPAY_API_KEY,
              storefrontUrl,
            },
          },
        ],
      },
    },
  ],
})
