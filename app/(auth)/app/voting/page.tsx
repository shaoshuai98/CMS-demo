'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { toast } from 'sonner'
import { 
  ArrowLeft, 
  Vote, 
  ExternalLink, 
  Users, 
  Calendar,
  Filter,
  CheckCircle
} from 'lucide-react'

interface Project {
  id: string
  title: string
  description: string
  teamMembers: Array<{
    name: string
    email: string
    role: string
  }>
  demoLink?: string
  category: string
  tags: string[]
  submitterName: string
  submitterTeam: string
  voteCount: number
  createdAt: string
}

interface VoteStats {
  systemStatus: {
    isVotingEnabled: boolean
    maxVotesPerUser: number
  }
  userStats: {
    votedCount: number
    remainingVotes: number
    maxVotes: number
  }
}

export default function VotingPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projects, setProjects] = useState<Project[]>([])
  const [voteStats, setVoteStats] = useState<VoteStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [votingFor, setVotingFor] = useState<string | null>(null)
  const [voteReason, setVoteReason] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [userVotedProjects, setUserVotedProjects] = useState<string[]>([])

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'unauthenticated') {
      router.push('/sign-in')
      return
    }

    fetchData()
  }, [status, router])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // 获取项目列表
      const projectsResponse = await fetch('/api/projects')
      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json()
        setProjects(projectsData)
      }

      // 获取投票统计
      const statsResponse = await fetch('/api/votes/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setVoteStats(statsData)
      }

      // 获取用户投票记录
      const votesResponse = await fetch('/api/votes')
      if (votesResponse.ok) {
        const votesData = await votesResponse.json()
        const votedProjectIds = votesData.map((vote: any) => vote.project?.id).filter(Boolean)
        setUserVotedProjects(votedProjectIds)
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async (projectId: string) => {
    if (!voteReason.trim()) {
      toast.error('请填写投票理由')
      return
    }

    if (voteReason.trim().length < 10) {
      toast.error('投票理由至少需要10个字符')
      return
    }

    try {
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId,
          reason: voteReason.trim(),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('投票成功！')
        setVotingFor(null)
        setVoteReason('')
        setUserVotedProjects([...userVotedProjects, projectId])
        
        // 更新投票统计
        if (voteStats) {
          setVoteStats({
            ...voteStats,
            userStats: {
              ...voteStats.userStats,
              votedCount: voteStats.userStats.votedCount + 1,
              remainingVotes: voteStats.userStats.remainingVotes - 1,
            }
          })
        }

        // 更新项目投票数
        setProjects(projects.map(p => 
          p.id === projectId 
            ? { ...p, voteCount: p.voteCount + 1 }
            : p
        ))
      } else {
        toast.error(data.error || '投票失败')
      }
    } catch (error) {
      console.error('投票失败:', error)
      toast.error('网络错误，请稍后重试')
    }
  }

  const canVoteForProject = (project: Project) => {
    // 检查是否已投票
    if (userVotedProjects.includes(project.id)) {
      return { canVote: false, reason: '已投票' }
    }

    // 检查是否为自己的项目
    // 确保 teamMembers 是数组
    const teamMembers = Array.isArray(project.teamMembers)
      ? project.teamMembers
      : (typeof project.teamMembers === 'string' ? JSON.parse(project.teamMembers) : [])

    const isOwnProject = project.submitterName === session?.user?.name ||
      teamMembers.some((member: any) => member.email === session?.user?.email)

    if (isOwnProject) {
      return { canVote: false, reason: '不能给自己的项目投票' }
    }

    // 检查剩余投票数
    if (!voteStats || voteStats.userStats.remainingVotes <= 0) {
      return { canVote: false, reason: '投票已用完' }
    }

    // 检查投票系统状态
    if (!voteStats.systemStatus.isVotingEnabled) {
      return { canVote: false, reason: '投票已关闭' }
    }

    return { canVote: true, reason: '' }
  }

  const filteredProjects = projects.filter(project => 
    categoryFilter === 'all' || project.category === categoryFilter
  )

  const categories = Array.from(new Set(projects.map(p => p.category).filter(Boolean)))

  if (status === 'loading' || loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  const voteProgress = voteStats ? (voteStats.userStats.votedCount / voteStats.userStats.maxVotes) * 100 : 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8">
        {/* 页面标题 */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/app/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回仪表板
            </Link>
          </Button>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            项目投票
          </h1>
          <p className="text-gray-600">
            为您喜欢的项目投票，每人最多可投 {voteStats?.systemStatus.maxVotesPerUser || 3} 票
          </p>
        </div>

        {/* 投票状态卡片 */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Vote className="h-5 w-5" />
              投票进度
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium">已投票数</span>
                  <span className="text-sm text-gray-500">
                    {voteStats?.userStats.votedCount || 0} / {voteStats?.userStats.maxVotes || 3}
                  </span>
                </div>
                <Progress value={voteProgress} />
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {voteStats?.userStats.remainingVotes || 0}
                  </div>
                  <div className="text-sm text-gray-500">剩余投票</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {filteredProjects.length}
                  </div>
                  <div className="text-sm text-gray-500">可投项目</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {userVotedProjects.length}
                  </div>
                  <div className="text-sm text-gray-500">已投项目</div>
                </div>
              </div>

              {!voteStats?.systemStatus.isVotingEnabled && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="text-yellow-800">
                    <strong>投票已暂停</strong>
                    <p className="text-sm mt-1">投票功能暂时关闭，请等待管理员开启。</p>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* 筛选器 */}
        <div className="mb-6">
          <div className="flex items-center gap-4">
            <Filter className="h-5 w-5 text-gray-500" />
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部分类</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category} value={category}>
                    {category}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-sm text-gray-500">
              共 {filteredProjects.length} 个项目
            </span>
          </div>
        </div>

        {/* 项目列表 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProjects.map((project) => {
            const { canVote, reason } = canVoteForProject(project)
            const isVoting = votingFor === project.id
            const hasVoted = userVotedProjects.includes(project.id)

            return (
              <Card key={project.id} className={`hover:shadow-lg transition-shadow ${hasVoted ? 'ring-2 ring-green-200' : ''}`}>
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="line-clamp-2 mb-2">
                        {project.title}
                        {hasVoted && (
                          <CheckCircle className="inline-block h-5 w-5 text-green-600 ml-2" />
                        )}
                      </CardTitle>
                      <CardDescription className="line-clamp-3">
                        {project.description}
                      </CardDescription>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-500 ml-4">
                      <Vote className="h-4 w-4" />
                      {project.voteCount}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* 项目信息 */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Badge variant="outline">{project.category}</Badge>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        {new Date(project.createdAt).toLocaleDateString()}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Users className="h-4 w-4" />
                      <span>{project.submitterName}</span>
                      {project.submitterTeam && (
                        <span className="text-gray-400">· {project.submitterTeam}</span>
                      )}
                    </div>

                    {project.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {project.tags.slice(0, 3).map((tag) => (
                          <Badge key={tag} variant="secondary" className="text-xs">
                            {tag}
                          </Badge>
                        ))}
                        {project.tags.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{project.tags.length - 3}
                          </Badge>
                        )}
                      </div>
                    )}

                    {project.demoLink && (
                      <Button variant="outline" size="sm" asChild>
                        <a href={project.demoLink} target="_blank" rel="noopener noreferrer">
                          <ExternalLink className="h-4 w-4 mr-2" />
                          查看演示
                        </a>
                      </Button>
                    )}
                  </div>

                  {/* 投票区域 */}
                  {isVoting ? (
                    <div className="space-y-4 p-4 bg-blue-50 rounded-lg">
                      <div className="space-y-2">
                        <Label htmlFor={`reason-${project.id}`}>投票理由 *</Label>
                        <Textarea
                          id={`reason-${project.id}`}
                          value={voteReason}
                          onChange={(e) => setVoteReason(e.target.value)}
                          placeholder="请详细说明您投票的理由和评价（至少10个字符）"
                          rows={3}
                        />
                        <p className="text-xs text-gray-500">
                          {voteReason.length}/10 字符（最少）
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleVote(project.id)}
                          disabled={voteReason.trim().length < 10}
                          className="flex-1"
                        >
                          确认投票
                        </Button>
                        <Button
                          variant="outline"
                          onClick={() => {
                            setVotingFor(null)
                            setVoteReason('')
                          }}
                        >
                          取消
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        asChild
                        className="flex-1"
                      >
                        <Link href={`/app/projects/${project.id}`}>
                          查看详情
                        </Link>
                      </Button>

                      {canVote ? (
                        <Button
                          onClick={() => setVotingFor(project.id)}
                          className="flex-1"
                          disabled={!voteStats?.systemStatus.isVotingEnabled}
                        >
                          <Vote className="h-4 w-4 mr-2" />
                          投票
                        </Button>
                      ) : (
                        <Button
                          disabled
                          variant="secondary"
                          className="flex-1"
                        >
                          {reason}
                        </Button>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <Vote className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无项目</h3>
            <p className="text-gray-500">
              {categoryFilter === 'all' ? '还没有项目提交' : '该分类下暂无项目'}
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
