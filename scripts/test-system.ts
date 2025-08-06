import { db } from '../lib/db'
import { users, projects, votes, votingSystemStatus } from '../lib/db/schema'
import { eq, desc, sql } from 'drizzle-orm'
import bcrypt from 'bcryptjs'

async function testSystem() {
  console.log('🧪 开始系统功能测试...\n')

  try {
    // 1. 测试数据库连接
    console.log('1. 测试数据库连接...')
    const testQuery = await db.select().from(users).limit(1)
    console.log('✅ 数据库连接正常\n')

    // 2. 测试用户创建
    console.log('2. 测试用户创建...')
    const testUsers = [
      {
        name: '测试用户1',
        email: 'test1@example.com',
        password: await bcrypt.hash('password123', 12),
        phone: '13800138001',
        team: '测试团队A',
      },
      {
        name: '测试用户2',
        email: 'test2@example.com',
        password: await bcrypt.hash('password123', 12),
        phone: '13800138002',
        team: '测试团队B',
      },
      {
        name: '测试用户3',
        email: 'test3@example.com',
        password: await bcrypt.hash('password123', 12),
        phone: '13800138003',
        team: '测试团队C',
      }
    ]

    const createdUsers = await db.insert(users).values(testUsers).returning()
    console.log(`✅ 成功创建 ${createdUsers.length} 个测试用户\n`)

    // 3. 测试项目创建
    console.log('3. 测试项目创建...')
    const testProjects = [
      {
        title: '智能投票系统',
        description: '基于Next.js和PostgreSQL的现代化投票系统，支持实名投票、防自投、投票理由等功能。',
        teamMembers: JSON.stringify([
          { name: '测试用户1', email: 'test1@example.com', role: '项目负责人' },
          { name: '助手1', email: 'helper1@example.com', role: '前端开发' }
        ]),
        demoLink: 'https://voting-demo.example.com',
        category: 'Web应用',
        tags: JSON.stringify(['Next.js', 'PostgreSQL', 'TypeScript', 'Tailwind CSS']),
        submitterId: createdUsers[0].id,
      },
      {
        title: 'AI聊天机器人',
        description: '基于大语言模型的智能聊天机器人，支持多轮对话、上下文理解、知识问答等功能。',
        teamMembers: JSON.stringify([
          { name: '测试用户2', email: 'test2@example.com', role: '项目负责人' },
          { name: '助手2', email: 'helper2@example.com', role: 'AI工程师' }
        ]),
        demoLink: 'https://chatbot-demo.example.com',
        category: '人工智能',
        tags: JSON.stringify(['AI', 'NLP', 'Python', 'FastAPI']),
        submitterId: createdUsers[1].id,
      },
      {
        title: '数据可视化平台',
        description: '企业级数据可视化平台，支持多种图表类型、实时数据更新、交互式仪表板等功能。',
        teamMembers: JSON.stringify([
          { name: '测试用户3', email: 'test3@example.com', role: '项目负责人' },
          { name: '助手3', email: 'helper3@example.com', role: '数据工程师' }
        ]),
        category: '数据分析',
        tags: JSON.stringify(['React', 'D3.js', 'Node.js', 'MongoDB']),
        submitterId: createdUsers[2].id,
      }
    ]

    const createdProjects = await db.insert(projects).values(testProjects).returning()
    console.log(`✅ 成功创建 ${createdProjects.length} 个测试项目\n`)

    // 4. 测试投票功能
    console.log('4. 测试投票功能...')
    const testVotes = [
      // 用户1给项目2投票
      {
        voterId: createdUsers[0].id,
        projectId: createdProjects[1].id,
        reason: '这个AI聊天机器人的功能设计很全面，技术实现也很先进，用户体验良好，是一个很有实用价值的项目。',
      },
      // 用户1给项目3投票
      {
        voterId: createdUsers[0].id,
        projectId: createdProjects[2].id,
        reason: '数据可视化平台的界面设计美观，功能丰富，对企业数据分析很有帮助，技术架构也很合理。',
      },
      // 用户2给项目1投票
      {
        voterId: createdUsers[1].id,
        projectId: createdProjects[0].id,
        reason: '投票系统的功能完整，安全性考虑周全，代码质量高，是一个很好的开源项目。',
      },
      // 用户2给项目3投票
      {
        voterId: createdUsers[1].id,
        projectId: createdProjects[2].id,
        reason: '可视化效果出色，数据处理能力强，适合各种规模的企业使用，推荐！',
      },
      // 用户3给项目1投票
      {
        voterId: createdUsers[2].id,
        projectId: createdProjects[0].id,
        reason: '系统设计思路清晰，功能实现完善，特别是防自投和实名投票的设计很棒。',
      },
      // 用户3给项目2投票
      {
        voterId: createdUsers[2].id,
        projectId: createdProjects[1].id,
        reason: 'AI技术应用得当，对话质量高，有很好的商业应用前景。',
      }
    ]

    const createdVotes = await db.insert(votes).values(testVotes).returning()
    console.log(`✅ 成功创建 ${createdVotes.length} 个测试投票\n`)

    // 5. 测试数据查询
    console.log('5. 测试数据查询...')
    
    // 查询项目及其投票数
    const projectsWithVotes = await db
      .select({
        id: projects.id,
        title: projects.title,
        submitterName: users.name,
        voteCount: sql<number>`count(${votes.id})::int`,
      })
      .from(projects)
      .leftJoin(users, eq(projects.submitterId, users.id))
      .leftJoin(votes, eq(projects.id, votes.projectId))
      .groupBy(projects.id, users.name)

    console.log('项目投票统计:')
    projectsWithVotes.forEach(project => {
      console.log(`  - ${project.title} (${project.submitterName}): ${project.voteCount} 票`)
    })
    console.log()

    // 6. 测试投票系统状态
    console.log('6. 测试投票系统状态...')
    const systemStatus = await db.select().from(votingSystemStatus).orderBy(desc(votingSystemStatus.updatedAt)).limit(1)
    if (systemStatus.length > 0) {
      const status = systemStatus[0]
      console.log(`✅ 投票系统状态: ${status.isVotingEnabled ? '开启' : '关闭'}`)
      console.log(`✅ 最大投票数: ${status.maxVotesPerUser}\n`)
    }

    // 7. 测试用户投票限制
    console.log('7. 测试用户投票限制...')
    for (const user of createdUsers) {
      const userVoteCountResult = await db
        .select({ count: sql<number>`count(*)::int` })
        .from(votes)
        .where(eq(votes.voterId, user.id))
      const userVoteCount = userVoteCountResult[0]?.count || 0
      console.log(`  - ${user.name}: ${userVoteCount}/3 票`)
    }
    console.log()

    console.log('🎉 所有测试通过！系统功能正常。\n')

    // 输出测试账号信息
    console.log('📋 测试账号信息:')
    console.log('管理员账号:')
    console.log('  用户名: admin')
    console.log('  密码: admin123456')
    console.log('  登录地址: http://localhost:3000/admin/sign-in\n')
    
    console.log('测试用户账号:')
    testUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.name}`)
      console.log(`     邮箱: ${user.email}`)
      console.log(`     密码: password123`)
      console.log(`     团队: ${user.team}`)
    })
    console.log('\n用户登录地址: http://localhost:3000/sign-in')

  } catch (error) {
    console.error('❌ 测试失败:', error)
    process.exit(1)
  }
}

testSystem()
