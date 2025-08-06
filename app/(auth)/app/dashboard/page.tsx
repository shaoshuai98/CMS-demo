'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import {
  Trophy,
  Vote,
  Plus,
  BarChart3,
  Clock,
  Users,
  Target,
  TrendingUp
} from 'lucide-react'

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
  totalStats: {
    totalProjects: number
    totalVotes: number
    totalUsers: number
  }
  projectRankings: Array<{
    projectId: string
    title: string
    description: string
    category: string
    submitterName: string
    submitterTeam: string
    voteCount: number
    rank: number
  }>
  recentVotes: Array<{
    id: string
    projectTitle: string
    voterName: string
    reason: string
    createdAt: string
  }>
  categoryStats: Array<{
    category: string
    projectCount: number
    voteCount: number
  }>
}

interface UserProject {
  id: string
  title: string
  description: string
  category: string
  voteCount: number
  createdAt: string
}

export default function DashboardPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [voteStats, setVoteStats] = useState<VoteStats | null>(null)
  const [userProjects, setUserProjects] = useState<UserProject[]>([])
  const [loading, setLoading] = useState(true)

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

      // 获取投票统计
      const statsResponse = await fetch('/api/votes/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setVoteStats(statsData)
      }

      // 获取用户项目
      const projectsResponse = await fetch('/api/projects')
      if (projectsResponse.ok) {
        const projectsData = await projectsResponse.json()
        // 过滤出当前用户的项目
        const myProjects = projectsData.filter((p: any) => p.submitterId === session?.user?.id)
        setUserProjects(myProjects)
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            欢迎回来，{session?.user?.name}！
          </h1>
          <p className="text-gray-600">
            在这里管理您的项目和投票
          </p>
        </div>

        {/* 快速统计卡片 */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">我的投票</CardTitle>
              <Vote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {voteStats?.userStats.votedCount || 0} / {voteStats?.userStats.maxVotes || 3}
              </div>
              <Progress value={voteProgress} className="mt-2" />
              <p className="text-xs text-muted-foreground mt-2">
                剩余 {voteStats?.userStats.remainingVotes || 0} 票
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">我的项目</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{userProjects.length}</div>
              <p className="text-xs text-muted-foreground">
                已提交项目数量
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总项目数</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{voteStats?.totalStats.totalProjects || 0}</div>
              <p className="text-xs text-muted-foreground">
                平台总项目数
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">投票状态</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                <Badge variant={voteStats?.systemStatus.isVotingEnabled ? "default" : "secondary"}>
                  {voteStats?.systemStatus.isVotingEnabled ? "开放中" : "已关闭"}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                投票系统状态
              </p>
            </CardContent>
          </Card>
        </div>

        {/* 主要内容区域 */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview">概览</TabsTrigger>
            <TabsTrigger value="projects">我的项目</TabsTrigger>
            <TabsTrigger value="voting">投票</TabsTrigger>
            <TabsTrigger value="rankings">排行榜</TabsTrigger>
            <TabsTrigger value="results">结果</TabsTrigger>
          </TabsList>

          {/* 概览标签页 */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* 最近投票活动 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    最近投票活动
                  </CardTitle>
                  <CardDescription>
                    查看最新的投票动态
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {voteStats?.recentVotes.slice(0, 5).map((vote) => (
                      <div key={vote.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {vote.projectTitle}
                          </p>
                          <p className="text-sm text-gray-500">
                            {vote.voterName} 投票
                          </p>
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(vote.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ))}
                    {(!voteStats?.recentVotes || voteStats.recentVotes.length === 0) && (
                      <p className="text-gray-500 text-center py-4">暂无投票活动</p>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* 分类统计 */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    分类统计
                  </CardTitle>
                  <CardDescription>
                    各分类项目和投票情况
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {voteStats?.categoryStats.map((category) => (
                      <div key={category.category} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{category.category || '未分类'}</span>
                          <span className="text-sm text-gray-500">
                            {category.projectCount} 项目 · {category.voteCount} 票
                          </span>
                        </div>
                        <Progress
                          value={(category.voteCount / (voteStats.totalStats.totalVotes || 1)) * 100}
                          className="h-2"
                        />
                      </div>
                    ))}
                    {(!voteStats?.categoryStats || voteStats.categoryStats.length === 0) && (
                      <p className="text-gray-500 text-center py-4">暂无分类数据</p>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* 我的项目标签页 */}
          <TabsContent value="projects" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">我的项目</h2>
              <Button asChild>
                <Link href="/app/projects/new">
                  <Plus className="h-4 w-4 mr-2" />
                  提交新项目
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {userProjects.map((project) => (
                <Card key={project.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <CardTitle className="line-clamp-2">{project.title}</CardTitle>
                    <CardDescription className="line-clamp-3">
                      {project.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex justify-between items-center mb-4">
                      <Badge variant="outline">{project.category || '未分类'}</Badge>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Vote className="h-4 w-4" />
                        {project.voteCount || 0}
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm" asChild className="flex-1">
                        <Link href={`/app/projects/${project.id}`}>
                          查看详情
                        </Link>
                      </Button>
                      <Button variant="outline" size="sm" asChild className="flex-1">
                        <Link href={`/app/projects/${project.id}/edit`}>
                          编辑
                        </Link>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              {userProjects.length === 0 && (
                <div className="col-span-full text-center py-12">
                  <Target className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">还没有项目</h3>
                  <p className="text-gray-500 mb-4">提交您的第一个项目开始参与投票吧！</p>
                  <Button asChild>
                    <Link href="/app/projects/new">
                      <Plus className="h-4 w-4 mr-2" />
                      提交项目
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          {/* 投票标签页 */}
          <TabsContent value="voting" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">投票中心</h2>
              <Button asChild disabled={!voteStats?.systemStatus.isVotingEnabled}>
                <Link href="/app/voting">
                  <Vote className="h-4 w-4 mr-2" />
                  开始投票
                </Link>
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>投票状态</CardTitle>
                <CardDescription>
                  您的投票进度和系统状态
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm font-medium">投票进度</span>
                      <span className="text-sm text-gray-500">
                        {voteStats?.userStats.votedCount || 0} / {voteStats?.userStats.maxVotes || 3}
                      </span>
                    </div>
                    <Progress value={voteProgress} />
                  </div>

                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {voteStats?.userStats.remainingVotes || 0}
                      </div>
                      <div className="text-sm text-gray-500">剩余投票</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {voteStats?.totalStats.totalVotes || 0}
                      </div>
                      <div className="text-sm text-gray-500">总投票数</div>
                    </div>
                  </div>

                  {!voteStats?.systemStatus.isVotingEnabled && (
                    <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mt-4">
                      <div className="flex items-center">
                        <div className="text-yellow-800">
                          <strong>投票已暂停</strong>
                          <p className="text-sm mt-1">投票功能暂时关闭，请等待管理员开启。</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 排行榜标签页 */}
          <TabsContent value="rankings" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">项目排行榜</h2>
              <Badge variant="outline">
                共 {voteStats?.totalStats.totalProjects || 0} 个项目
              </Badge>
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  投票排行榜
                </CardTitle>
                <CardDescription>
                  按投票数排序的项目排名
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {voteStats?.projectRankings.slice(0, 10).map((project) => (
                    <div key={project.projectId} className="flex items-center space-x-4 p-4 rounded-lg border">
                      <div className="flex-shrink-0">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                          project.rank === 1 ? 'bg-yellow-100 text-yellow-800' :
                          project.rank === 2 ? 'bg-gray-100 text-gray-800' :
                          project.rank === 3 ? 'bg-orange-100 text-orange-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {project.rank}
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-medium text-gray-900 truncate">
                          {project.title}
                        </h3>
                        <p className="text-sm text-gray-500">
                          {project.submitterName} · {project.submitterTeam}
                        </p>
                        {project.category && (
                          <Badge variant="outline" className="mt-1">
                            {project.category}
                          </Badge>
                        )}
                      </div>
                      <div className="flex-shrink-0 text-right">
                        <div className="text-lg font-bold text-blue-600">
                          {project.voteCount}
                        </div>
                        <div className="text-xs text-gray-500">票</div>
                      </div>
                    </div>
                  ))}
                  {(!voteStats?.projectRankings || voteStats.projectRankings.length === 0) && (
                    <p className="text-gray-500 text-center py-8">暂无项目数据</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 结果标签页 */}
          <TabsContent value="results" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold">投票结果</h2>
              <Button asChild>
                <Link href="/app/results">
                  <Trophy className="h-4 w-4 mr-2" />
                  查看完整结果
                </Link>
              </Button>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>快速预览</CardTitle>
                <CardDescription>
                  投票结果概览，点击查看详细结果
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">
                      {voteStats?.totalStats.totalProjects || 0}
                    </div>
                    <div className="text-sm text-gray-500">参赛项目</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">
                      {voteStats?.totalStats.totalVotes || 0}
                    </div>
                    <div className="text-sm text-gray-500">总投票数</div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="font-medium">前三名项目</h3>
                  {voteStats?.projectRankings.slice(0, 3).map((project, index) => (
                    <div key={project.projectId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          index === 0 ? 'bg-yellow-100 text-yellow-800' :
                          index === 1 ? 'bg-gray-100 text-gray-800' :
                          'bg-orange-100 text-orange-800'
                        }`}>
                          {index + 1}
                        </div>
                        <div>
                          <div className="font-medium">{project.title}</div>
                          <div className="text-sm text-gray-500">{project.submitterName}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <Vote className="h-4 w-4" />
                        {project.voteCount}
                      </div>
                    </div>
                  ))}
                  {(!voteStats?.projectRankings || voteStats.projectRankings.length === 0) && (
                    <p className="text-gray-500 text-center py-4">暂无投票数据</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}