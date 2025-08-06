import { NextRequest, NextResponse } from 'next/server'
import { requireCustomAdminAuth } from '@/lib/auth/utils'
import { db } from '@/lib/db'
import { projects } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireCustomAdminAuth()

    const { isBlocked } = await request.json()
    const { id: projectId } = await params

    if (typeof isBlocked !== 'boolean') {
      return NextResponse.json(
        { error: '屏蔽状态参数无效' },
        { status: 400 }
      )
    }

    // 检查项目是否存在
    const existingProject = await db.query.projects.findFirst({
      where: eq(projects.id, projectId)
    })

    if (!existingProject) {
      return NextResponse.json(
        { error: '项目不存在' },
        { status: 404 }
      )
    }

    // 更新项目状态
    const [updatedProject] = await db
      .update(projects)
      .set({ 
        isBlocked,
        updatedAt: new Date()
      })
      .where(eq(projects.id, projectId))
      .returning({
        id: projects.id,
        title: projects.title,
        isBlocked: projects.isBlocked,
      })

    return NextResponse.json({
      message: isBlocked ? '项目已被屏蔽' : '项目已恢复',
      project: updatedProject
    })

  } catch (error) {
    console.error('更新项目状态错误:', error)
    return NextResponse.json(
      { error: '更新项目状态失败' },
      { status: 500 }
    )
  }
}
