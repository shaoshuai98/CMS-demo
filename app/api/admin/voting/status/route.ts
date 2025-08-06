import { NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { votingSystemStatus } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function GET() {
  try {
    await requireCustomAdminAuth()

    const status = await db.query.votingSystemStatus.findFirst({
      orderBy: [desc(votingSystemStatus.updatedAt)]
    })

    if (!status) {
      return NextResponse.json(
        { error: '投票系统状态未初始化' },
        { status: 404 }
      )
    }

    return NextResponse.json(status)
  } catch (error) {
    console.error('获取投票系统状态错误:', error)
    return NextResponse.json(
      { error: '获取投票系统状态失败' },
      { status: 500 }
    )
  }
}
