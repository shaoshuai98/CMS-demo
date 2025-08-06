import { NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { votes, projects, users } from '@/lib/db/schema'
import { eq, desc } from 'drizzle-orm'

export async function GET() {
  try {
    await requireCustomAdminAuth()

    const recentVotes = await db
      .select({
        id: votes.id,
        projectTitle: projects.title,
        voterName: users.name,
        reason: votes.reason,
        createdAt: votes.createdAt,
      })
      .from(votes)
      .leftJoin(projects, eq(votes.projectId, projects.id))
      .leftJoin(users, eq(votes.voterId, users.id))
      .where(eq(projects.isBlocked, false))
      .orderBy(desc(votes.createdAt))
      .limit(20)

    return NextResponse.json(recentVotes)
  } catch (error) {
    console.error('获取最近投票记录错误:', error)
    return NextResponse.json(
      { error: '获取最近投票记录失败' },
      { status: 500 }
    )
  }
}
