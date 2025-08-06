import { NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { votes, projects, users } from '@/lib/db/schema'
import { eq, sql, desc } from 'drizzle-orm'

export async function GET() {
  try {
    await requireCustomAdminAuth()

    // 获取总投票数和投票人数
    const voteStats = await db
      .select({
        totalVotes: sql<number>`count(*)::int`,
        totalVoters: sql<number>`count(distinct ${votes.voterId})::int`,
      })
      .from(votes)

    // 计算平均投票数
    const averageVotesPerUser = voteStats[0]?.totalVoters > 0 
      ? voteStats[0].totalVotes / voteStats[0].totalVoters 
      : 0

    // 获取热门项目（按投票数排序）
    const topProjects = await db
      .select({
        title: projects.title,
        voteCount: sql<number>`count(${votes.id})::int`,
      })
      .from(projects)
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .where(eq(projects.isBlocked, false))
      .groupBy(projects.id, projects.title)
      .orderBy(desc(sql<number>`count(${votes.id})`))
      .limit(10)

    return NextResponse.json({
      totalVotes: voteStats[0]?.totalVotes || 0,
      totalVoters: voteStats[0]?.totalVoters || 0,
      averageVotesPerUser,
      topProjects,
    })
  } catch (error) {
    console.error('获取投票统计错误:', error)
    return NextResponse.json(
      { error: '获取投票统计失败' },
      { status: 500 }
    )
  }
}
