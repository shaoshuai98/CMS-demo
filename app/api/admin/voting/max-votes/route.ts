import { NextRequest, NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { votingSystemStatus } from '@/lib/db/schema'
import { desc } from 'drizzle-orm'

export async function POST(request: NextRequest) {
  try {
    const session = await requireCustomAdminAuth()
    const { maxVotesPerUser } = await request.json()

    if (!Number.isInteger(maxVotesPerUser) || maxVotesPerUser < 1 || maxVotesPerUser > 10) {
      return NextResponse.json(
        { error: '每人最大投票数应为1-10之间的整数' },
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
      isVotingEnabled: currentStatus.isVotingEnabled,
      maxVotesPerUser,
      updatedBy: session.user.id,
    }).returning()

    return NextResponse.json({
      message: '最大投票数已更新',
      status: newStatus
    })

  } catch (error) {
    console.error('更新最大投票数错误:', error)
    return NextResponse.json(
      { error: '更新最大投票数失败' },
      { status: 500 }
    )
  }
}
