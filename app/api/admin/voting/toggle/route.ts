import { NextRequest, NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { votingSystemStatus } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function POST(request: NextRequest) {
  try {
    const session = await requireCustomAdminAuth()
    const { isVotingEnabled } = await request.json()

    if (typeof isVotingEnabled !== 'boolean') {
      return NextResponse.json(
        { error: '投票状态参数无效' },
        { status: 400 }
      )
    }

    // 获取当前状态
    const currentStatus = await db.query.votingSystemStatus.findFirst({
      orderBy: [desc(votingSystemStatus.updatedAt)]
    })

    if (!currentStatus) {
      return NextResponse.json(
        { error: '投票系统状态未初始化' },
        { status: 404 }
      )
    }

    // 创建新的状态记录
    const [newStatus] = await db.insert(votingSystemStatus).values({
      isVotingEnabled,
      maxVotesPerUser: currentStatus.maxVotesPerUser,
      updatedBy: session.user.id,
    }).returning()

    return NextResponse.json({
      message: isVotingEnabled ? '投票系统已开启' : '投票系统已关闭',
      status: newStatus
    })

  } catch (error) {
    console.error('更新投票系统状态错误:', error)
    return NextResponse.json(
      { error: '更新投票系统状态失败' },
      { status: 500 }
    )
  }
}
