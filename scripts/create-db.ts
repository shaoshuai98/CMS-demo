import postgres from 'postgres'

async function createDatabase() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL environment variable is required')
  }

  // 解析 DATABASE_URL 获取连接信息
  const url = new URL(process.env.DATABASE_URL)
  const dbName = url.pathname.slice(1) // 去掉开头的 '/'
  
  // 连接到默认的postgres数据库
  const adminUrl = new URL(process.env.DATABASE_URL)
  adminUrl.pathname = '/postgres'
  
  const sql = postgres(adminUrl.toString())

  try {
    // 检查数据库是否已存在
    const result = await sql`
      SELECT 1 FROM pg_database WHERE datname = ${dbName}
    `

    if (result.length === 0) {
      // 创建数据库
      await sql.unsafe(`CREATE DATABASE ${dbName}`)
      console.log(`✅ 数据库 ${dbName} 创建成功`)
    } else {
      console.log(`ℹ️ 数据库 ${dbName} 已存在`)
    }
  } catch (error) {
    console.error('❌ 创建数据库失败:', error)
    process.exit(1)
  } finally {
    await sql.end()
  }
}

createDatabase()
