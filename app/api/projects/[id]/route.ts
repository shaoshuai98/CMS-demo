import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { projects, votes, users } from '@/lib/db/schema'
import { getUserSession } from '@/lib/auth/utils'
import { eq, sql, and } from 'drizzle-orm'

// 获取单个项目详情
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserSession()
    if (!session) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const { id: projectId } = await params

    // 获取项目详情及投票信息
    const [projectDetail] = await db
      .select({
        id: projects.id,
        title: projects.title,
        description: projects.description,
        teamMembers: projects.teamMembers,
        demoLink: projects.demoLink,
        category: projects.category,
        tags: projects.tags,
        submitterId: projects.submitterId,
        submitterName: users.name,
        submitterTeam: users.team,
        isBlocked: projects.isBlocked,
        createdAt: projects.createdAt,
        voteCount: sql<number>`count(${votes.id})::int`,
      })
      .from(projects)
      .leftJoin(users, eq(projects.submitterId, users.id))
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .where(and(eq(projects.id, projectId), eq(projects.isBlocked, false)))
      .groupBy(projects.id, users.name, users.team)

    if (!projectDetail) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    // 获取项目的所有投票评价
    const projectVotes = await db
      .select({
        id: votes.id,
        reason: votes.reason,
        voterName: users.name,
        voterTeam: users.team,
        createdAt: votes.createdAt,
      })
      .from(votes)
      .leftJoin(users, eq(votes.voterId, users.id))
      .where(eq(votes.projectId, projectId))
      .orderBy(votes.createdAt)

    // 检查当前用户是否已投票
    const userVote = await db.query.votes.findFirst({
      where: and(
        eq(votes.projectId, projectId),
        eq(votes.voterId, session.user.id)
      )
    })

    return NextResponse.json({
      project: {
        ...projectDetail,
        teamMembers: projectDetail.teamMembers ? JSON.parse(projectDetail.teamMembers) : [],
        tags: projectDetail.tags ? JSON.parse(projectDetail.tags) : [],
      },
      votes: projectVotes,
      userHasVoted: !!userVote,
      userVote: userVote
    })
  } catch (error) {
    console.error('获取项目详情错误:', error)
    return NextResponse.json(
      { error: '获取项目详情失败' },
      { status: 500 }
    )
  }
}

// 更新项目
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserSession()
    if (!session) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const { id: projectId } = await params
    const { title, description, teamMembers, demoLink, category, tags } = await request.json()

    // 检查项目是否存在且用户有权限编辑
    const existingProject = await db.query.projects.findFirst({
      where: eq(projects.id, projectId)
    })

    if (!existingProject) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    if (existingProject.submitterId !== session.user.id) {
      return NextResponse.json(
        { error: '无权限编辑此项目' },
        { status: 403 }
      )
    }

    // 验证必填字段
    if (!title || !description || !teamMembers) {
      return NextResponse.json(
        { error: '项目标题、描述和团队成员为必填项' },
        { status: 400 }
      )
    }

    // 更新项目
    const [updatedProject] = await db
      .update(projects)
      .set({
        title,
        description,
        teamMembers: JSON.stringify(teamMembers),
        demoLink,
        category,
        tags: tags ? JSON.stringify(tags) : null,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))
      .returning()

    return NextResponse.json({
      message: '项目更新成功',
      project: {
        ...updatedProject,
        teamMembers: JSON.parse(updatedProject.teamMembers),
        tags: updatedProject.tags ? JSON.parse(updatedProject.tags) : [],
      }
    })
  } catch (error) {
    console.error('更新项目错误:', error)
    return NextResponse.json(
      { error: '更新项目失败' },
      { status: 500 }
    )
  }
}

// 删除项目
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await getUserSession()
    if (!session) {
      return NextResponse.json({ error: '未授权' }, { status: 401 })
    }

    const { id: projectId } = await params

    // 检查项目是否存在且用户有权限删除
    const existingProject = await db.query.projects.findFirst({
      where: eq(projects.id, projectId)
    })

    if (!existingProject) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    if (existingProject.submitterId !== session.user.id) {
      return NextResponse.json(
        { error: '无权限删除此项目' },
        { status: 403 }
      )
    }

    // 删除项目（软删除，设置为blocked）
    await db
      .update(projects)
      .set({
        isBlocked: true,
        updatedAt: new Date(),
      })
      .where(eq(projects.id, projectId))

    return NextResponse.json({
      message: '项目删除成功'
    })
  } catch (error) {
    console.error('删除项目错误:', error)
    return NextResponse.json(
      { error: '删除项目失败' },
      { status: 500 }
    )
  }
}
