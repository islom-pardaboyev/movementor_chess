import type { IncomingMessage } from 'node:http'
import { loadEnv, type Plugin } from 'vite'

async function readBody(req: IncomingMessage): Promise<string> {
  let body = ''
  for await (const chunk of req) body += chunk
  return body
}

export function devApi(): Plugin {
  return {
    name: 'movementor-dev-api',
    apply: 'serve',
    configureServer(server) {
      const env = loadEnv('development', server.config.root, '')
      const keys = [
        'FIREBASE_SERVICE_ACCOUNT',
        'ADMIN_EMAILS',
        'ADMIN_USER',
        'ADMIN_PASSWORD',
        'PASS_SECRET',
        'RESEND_API_KEY',
      ]
      process.env.MAIL_LOG = '1'
      for (const key of keys) if (env[key]) process.env[key] = env[key]
      server.middlewares.use(async (req, res, next) => {
        const name = req.url?.match(/^\/api\/([a-z-]+)(\?|$)/)?.[1]
        if (!name) return next()
        try {
          const mod = (await server.ssrLoadModule(`/api/${name}.ts`)) as Record<string, unknown>
          const handler = mod[req.method ?? 'GET'] as ((r: Request) => Promise<Response>) | undefined
          if (!handler) return void ((res.statusCode = 405), res.end())
          const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
          const response = await handler(
            new Request(`http://localhost${req.url}`, {
              method: req.method,
              headers: req.headers as Record<string, string>,
              body: hasBody ? await readBody(req) : undefined,
            }),
          )
          res.statusCode = response.status
          response.headers.forEach((v, k) => res.setHeader(k, v))
          res.end(Buffer.from(await response.arrayBuffer()))
        } catch (e) {
          server.config.logger.error(`[api/${name}] ${e instanceof Error ? e.message : String(e)}`)
          res.statusCode = 500
          res.end('{"error":"server"}')
        }
      })
    },
  }
}
