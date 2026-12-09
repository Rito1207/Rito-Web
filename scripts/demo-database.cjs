// Only loaded in a demo child. Each server gets a fresh private database in memory.
const { EventEmitter } = require('node:events')
const { createRequire } = require('node:module')
const { join } = require('node:path')
const { readFileSync } = require('node:fs')
const { PGlite } = require('@electric-sql/pglite')
const sourceRequire = createRequire(join(process.cwd(), 'server.js'))
const database = new PGlite()
const ready = database.exec(readFileSync(join(process.cwd(), 'database/schema.sql'), 'utf8'))
class DemoPool extends EventEmitter {
  async query(sql, params = []) {
    await ready
    const result = params.length || !sql.includes(';') ? await database.query(sql, params) : (await database.exec(sql)).at(-1)
    return { ...result, rowCount: result.affectedRows || result.rows.length }
  }
  end() { return database.close() }
}
sourceRequire('pg').Pool = DemoPool
