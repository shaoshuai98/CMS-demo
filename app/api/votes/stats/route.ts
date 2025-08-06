import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { votes, projects, users, votingSystemStatus } from '@/lib/db/schema'
import { getUserSession } from '@/lib/auth/utils'
import { eq, sql, desc } from 'drizzle-orm'

// 获取投票统计信息
export async function GET() {
  try {
    const session = await getUserSession()
    if (!session) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    // 获取投票系统状态
    const systemStatus = await db.query.votingSystemStatus.findFirst({
      orderBy: (votingSystemStatus, { desc }) => [desc(votingSystemStatus.updatedAt)]
    })

    // 获取项目排行榜（按投票数排序）
    const projectRankings = await db
      .select({
        projectId: projects.id,
        title: projects.title,
        description: projects.description,
        category: projects.category,
        submitterName: users.name,
        submitterTeam: users.team,
        voteCount: sql<number>`count(${votes.id})::int`,
        createdAt: projects.createdAt,
      })
      .from(projects)
      .leftJoin(users, eq(projects.submitterId, users.id))
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .where(eq(projects.isBlocked, false))
      .groupBy(projects.id, users.name, users.team)
      .orderBy(desc(sql<number>`count(${votes.id})`), desc(projects.createdAt))
      .limit(20)

    // 获取总体统计
    const totalStats = await db
      .select({
        totalProjects: sql<number>`count(distinct ${projects.id})::int`,
        totalVotes: sql<number>`count(${votes.id})::int`,
        totalUsers: sql<number>`count(distinct ${votes.voterId})::int`,
      })
      .from(projects)
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .where(eq(projects.isBlocked, false))

    // 获取用户投票统计
    const userVoteCount = await db
      .select({ count: sql<number>`count(*)::int` })
      .from(votes)
      .where(eq(votes.voterId, session.user.id))

    const maxVotes = systemStatus?.maxVotesPerUser || 3
    const userVotes = userVoteCount[0]?.count || 0
    const remainingVotes = maxVotes - userVotes

    // 获取最近的投票活动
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
      .limit(10)

    // 获取分类统计
    const categoryStats = await db
      .select({
        category: projects.category,
        projectCount: sql<number>`count(distinct ${projects.id})::int`,
        voteCount: sql<number>`count(${votes.id})::int`,
      })
      .from(projects)
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .where(eq(projects.isBlocked, false))
      .groupBy(projects.category)
      .orderBy(desc(sql<number>`count(${votes.id})`))

    return NextResponse.json({
      systemStatus: {
        isVotingEnabled: systemStatus?.isVotingEnabled || false,
        maxVotesPerUser: maxVotes,
      },
      userStats: {
        votedCount: userVotes,
        remainingVotes,
        maxVotes,
      },
      totalStats: totalStats[0] || {
        totalProjects: 0,
        totalVotes: 0,
        totalUsers: 0,
      },
      projectRankings: projectRankings.map(project => ({
        ...project,
        rank: projectRankings.indexOf(project) + 1,
      })),
      recentVotes,
      categoryStats: categoryStats.filter(stat => stat.category),
    })
  } catch (error) {
    console.error('获取投票统计错误:', error)
    return NextResponse.json(
      { error: '获取投票统计失败' },
      { status: 500 }
    )
  }
}
