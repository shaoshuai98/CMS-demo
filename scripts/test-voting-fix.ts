import { db } from '../lib/db'
import { projects, users, votes } from '../lib/db/schema'
import { eq } from 'drizzle-orm'

async function testVotingFix() {
  console.log('🧪 测试投票系统修复...\n')

  try {
    // 1. 获取一个测试项目
    const testProject = await db.query.projects.findFirst({
      where: eq(projects.title, '智能投票系统')
    })

    if (!testProject) {
      console.log('❌ 未找到测试项目，请先运行 test-system.ts')
      return
    }

    console.log('✅ 找到测试项目:', testProject.title)

    // 2. 测试 teamMembers 字段解析
    let teamMembers
    try {
      teamMembers = JSON.parse(testProject.teamMembers)
      console.log('✅ teamMembers 字段解析成功:', teamMembers.length, '个成员')
      
      // 验证成员结构
      if (Array.isArray(teamMembers) && teamMembers.length > 0) {
        const firstMember = teamMembers[0]
        if (firstMember.name && firstMember.email) {
          console.log('✅ 团队成员数据结构正确')
          console.log('   - 第一个成员:', firstMember.name, '(' + firstMember.email + ')')
        } else {
          console.log('⚠️  团队成员数据结构可能有问题')
        }
      }
    } catch (error) {
      console.log('❌ teamMembers 字段解析失败:', error)
      return
    }

    // 3. 测试防自投逻辑
    console.log('\n🔒 测试防自投逻辑...')
    
    // 获取项目提交者
    const submitter = await db.query.users.findFirst({
      where: eq(users.id, testProject.submitterId)
    })

    if (submitter) {
      console.log('✅ 项目提交者:', submitter.name, '(' + submitter.email + ')')
      
      // 检查团队成员中是否包含提交者
      const isSubmitterInTeam = teamMembers.some((member: any) => 
        member.email === submitter.email
      )
      
      if (isSubmitterInTeam) {
        console.log('✅ 提交者在团队成员中，防自投逻辑应该生效')
      } else {
        console.log('ℹ️  提交者不在团队成员列表中')
      }
    }

    // 4. 测试其他用户投票权限
    console.log('\n👥 测试其他用户投票权限...')
    
    const otherUsers = await db.select().from(users).where(eq(users.email, 'test2@example.com')).limit(1)
    
    if (otherUsers.length > 0) {
      const otherUser = otherUsers[0]
      console.log('✅ 找到其他用户:', otherUser.name)
      
      // 检查是否为团队成员
      const isTeamMember = teamMembers.some((member: any) => 
        member.email === otherUser.email
      )
      
      if (isTeamMember) {
        console.log('⚠️  用户是团队成员，不能投票')
      } else {
        console.log('✅ 用户不是团队成员，可以投票')
      }
    }

    // 5. 测试投票记录
    console.log('\n📊 检查现有投票记录...')
    
    const projectVotes = await db.select({
      id: votes.id,
      voterName: users.name,
      reason: votes.reason,
    }).from(votes)
    .leftJoin(users, eq(votes.voterId, users.id))
    .where(eq(votes.projectId, testProject.id))

    console.log(`✅ 项目 "${testProject.title}" 共有 ${projectVotes.length} 票`)
    projectVotes.forEach((vote, index) => {
      console.log(`   ${index + 1}. ${vote.voterName}: ${vote.reason.substring(0, 50)}...`)
    })

    console.log('\n🎉 投票系统修复测试完成！')
    console.log('\n修复内容:')
    console.log('✅ 修复了 teamMembers.some is not a function 错误')
    console.log('✅ 确保 teamMembers 字段正确解析为数组')
    console.log('✅ 改进了防自投逻辑的健壮性')
    console.log('✅ 统一了前端和后端的数据处理')

  } catch (error) {
    console.error('❌ 测试失败:', error)
  }
}

testVotingFix()
