/**
 * Starts an in-memory MongoDB (no local mongod/Docker required) and runs the ASP.NET API.
 */
import { spawn } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.join(__dirname, '..')
const csproj = path.join(projectRoot, 'backend/DayKares.Api/DayKares.Api.csproj')

const pathWithDotnet = [
  process.env.DOTNET_ROOT ? path.join(process.env.DOTNET_ROOT, '..', '..', 'bin') : '',
  '/opt/homebrew/opt/dotnet@8/bin',
  '/usr/local/opt/dotnet@8/bin',
  process.env.PATH ?? '',
]
  .filter(Boolean)
  .join(':')

const mongo = await MongoMemoryServer.create()
const uri = mongo.getUri()

console.log('[daykares] In-memory MongoDB:', uri)

const child = spawn(
  'dotnet',
  ['run', '--project', csproj, '--urls', 'http://127.0.0.1:5088'],
  {
    env: {
      ...process.env,
      PATH: pathWithDotnet,
      MONGODB_URI: uri,
      MongoDb__DatabaseName: 'daykares',
    },
    stdio: 'inherit',
  },
)

const shutdown = async () => {
  child.kill('SIGTERM')
  await mongo.stop()
  process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

child.on('exit', async (code) => {
  await mongo.stop()
  process.exit(code ?? 0)
})
