'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { toast } from 'sonner'
import { 
  Trophy, 
  Vote, 
  ArrowLeft, 
  Medal, 
  Award,
  Users,
  BarChart3,
  MessageSquare,
  Calendar,
  ExternalLink
} from 'lucide-react'

interface ProjectRanking {
  projectId: string
  title: string
  description: string
  category: string
  submitterName: string
  submitterTeam: string
  voteCount: number
  rank: number
  createdAt: string
  demoLink?: string
  tags: string[]
}

interface VoteDetail {
  id: string
  voterName: string
  voterTeam: string
  reason: string
  createdAt: string
}

interface ResultsStats {
  totalProjects: number
  totalVotes: number
  totalUsers: number
  averageVotesPerProject: number
  projectRankings: ProjectRanking[]
  categoryStats: Array<{
    category: string
    projectCount: number
    voteCount: number
  }>
}

export default function ResultsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [stats, setStats] = useState<ResultsStats | null>(null)
  const [selectedProject, setSelectedProject] = useState<ProjectRanking | null>(null)
  const [projectVotes, setProjectVotes] = useState<VoteDetail[]>([])
  const [loading, setLoading] = useState(true)
  const [loadingVotes, setLoadingVotes] = useState(false)

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'unauthenticated') {
      router.push('/sign-in')
      return
    }

    fetchResults()
  }, [status, router])

  const fetchResults = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/votes/stats')
      if (response.ok) {
        const data = await response.json()
        setStats(data)
      } else {
        toast.error('获取结果数据失败')
      }
    } catch (error) {
      console.error('获取结果数据失败:', error)
      toast.error('获取结果数据失败')
    } finally {
      setLoading(false)
    }
  }

  const fetchProjectVotes = async (projectId: string) => {
    try {
      setLoadingVotes(true)
      const response = await fetch(`/api/projects/${projectId}`)
      if (response.ok) {
        const data = await response.json()
        setProjectVotes(data.votes || [])
      } else {
        toast.error('获取投票详情失败')
      }
    } catch (error) {
      console.error('获取投票详情失败:', error)
      toast.error('获取投票详情失败')
    } finally {
      setLoadingVotes(false)
    }
  }

  const handleViewProjectVotes = (project: ProjectRanking) => {
    setSelectedProject(project)
    fetchProjectVotes(project.projectId)
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="h-6 w-6 text-yellow-600" />
      case 2:
        return <Medal className="h-6 w-6 text-gray-600" />
      case 3:
        return <Award className="h-6 w-6 text-orange-600" />
      default:
        return <div className="h-6 w-6 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center text-sm font-bold">{rank}</div>
    }
  }

  const getRankBadgeColor = (rank: number) => {
    switch (rank) {
      case 1:
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 2:
        return 'bg-gray-100 text-gray-800 border-gray-200'
      case 3:
        return 'bg-orange-100 text-orange-800 border-orange-200'
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200'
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
            投票结果
          </h1>
          <p className="text-gray-600">
            查看项目排名和投票统计
          </p>
        </div>

        {/* 统计概览 */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">参赛项目</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalProjects || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总投票数</CardTitle>
              <Vote className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalVotes || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">参与投票</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.totalUsers || 0}</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">平均票数</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats?.averageVotesPerProject?.toFixed(1) || '0.0'}
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="rankings" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="rankings">项目排名</TabsTrigger>
            <TabsTrigger value="categories">分类统计</TabsTrigger>
          </TabsList>

          {/* 项目排名 */}
          <TabsContent value="rankings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Trophy className="h-5 w-5" />
                  项目排行榜
                </CardTitle>
                <CardDescription>
                  按投票数排序的项目排名
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.projectRankings.map((project) => (
                    <div key={project.projectId} className="flex items-center space-x-4 p-4 rounded-lg border hover:shadow-md transition-shadow">
                      <div className="flex-shrink-0">
                        {getRankIcon(project.rank)}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 truncate">
                            {project.title}
                          </h3>
                          <Badge className={getRankBadgeColor(project.rank)}>
                            第 {project.rank} 名
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">
                          {project.description}
                        </p>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{project.submitterName}</span>
                          {project.submitterTeam && (
                            <span>· {project.submitterTeam}</span>
                          )}
                          <Badge variant="outline">{project.category}</Badge>
                          <div className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            {new Date(project.createdAt).toLocaleDateString()}
                          </div>
                        </div>

                        {project.tags.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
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
                      </div>
                      
                      <div className="flex-shrink-0 text-right">
                        <div className="text-2xl font-bold text-blue-600 mb-1">
                          {project.voteCount}
                        </div>
                        <div className="text-xs text-gray-500 mb-3">票</div>
                        
                        <div className="flex flex-col gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewProjectVotes(project)}
                          >
                            <MessageSquare className="h-4 w-4 mr-1" />
                            查看评价
                          </Button>
                          
                          {project.demoLink && (
                            <Button variant="outline" size="sm" asChild>
                              <a href={project.demoLink} target="_blank" rel="noopener noreferrer">
                                <ExternalLink className="h-4 w-4 mr-1" />
                                演示
                              </a>
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {(!stats?.projectRankings || stats.projectRankings.length === 0) && (
                    <div className="text-center py-8">
                      <Trophy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">暂无项目数据</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* 分类统计 */}
          <TabsContent value="categories" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  分类统计
                </CardTitle>
                <CardDescription>
                  各分类的项目数量和投票情况
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {stats?.categoryStats.map((category) => {
                    const percentage = stats.totalVotes > 0
                      ? (category.voteCount / stats.totalVotes) * 100
                      : 0

                    return (
                      <div key={category.category} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{category.category || '未分类'}</span>
                            <Badge variant="outline" className="text-xs">
                              {category.projectCount} 项目
                            </Badge>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-blue-600">
                              {category.voteCount}
                            </div>
                            <div className="text-xs text-gray-500">
                              {percentage.toFixed(1)}%
                            </div>
                          </div>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    )
                  })}

                  {(!stats?.categoryStats || stats.categoryStats.length === 0) && (
                    <div className="text-center py-8">
                      <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">暂无分类数据</p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 项目投票详情弹窗 */}
        {selectedProject && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full max-h-[80vh] overflow-hidden">
              <div className="p-6 border-b">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold text-gray-900 mb-2">
                      {selectedProject.title}
                    </h2>
                    <div className="flex items-center gap-2">
                      <Badge className={getRankBadgeColor(selectedProject.rank)}>
                        第 {selectedProject.rank} 名
                      </Badge>
                      <Badge variant="outline">{selectedProject.category}</Badge>
                      <span className="text-sm text-gray-500">
                        {selectedProject.voteCount} 票
                      </span>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSelectedProject(null)}
                  >
                    ✕
                  </Button>
                </div>
              </div>

              <div className="p-6 overflow-y-auto max-h-[60vh]">
                <div className="mb-6">
                  <h3 className="font-medium mb-2">项目描述</h3>
                  <p className="text-gray-600">{selectedProject.description}</p>
                </div>

                <div className="mb-6">
                  <h3 className="font-medium mb-3">投票评价 ({projectVotes.length})</h3>
                  {loadingVotes ? (
                    <div className="text-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
                      <p className="text-sm text-gray-600">加载中...</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {projectVotes.map((vote) => (
                        <div key={vote.id} className="p-4 bg-gray-50 rounded-lg">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{vote.voterName}</span>
                              {vote.voterTeam && (
                                <span className="text-xs text-gray-500">· {vote.voterTeam}</span>
                              )}
                            </div>
                            <span className="text-xs text-gray-400">
                              {new Date(vote.createdAt).toLocaleString()}
                            </span>
                          </div>
                          <p className="text-sm text-gray-700">{vote.reason}</p>
                        </div>
                      ))}

                      {projectVotes.length === 0 && (
                        <div className="text-center py-4">
                          <MessageSquare className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">暂无投票评价</p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
