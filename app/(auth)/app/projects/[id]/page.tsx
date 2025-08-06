'use client'

import { useEffect, useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'
import { 
  ArrowLeft, 
  Vote, 
  ExternalLink, 
  Users, 
  Calendar,
  MessageSquare,
  CheckCircle,
  Edit
} from 'lucide-react'

interface TeamMember {
  name: string
  email: string
  role: string
}

interface ProjectDetail {
  id: string
  title: string
  description: string
  teamMembers: TeamMember[]
  demoLink?: string
  category: string
  tags: string[]
  submitterName: string
  submitterTeam: string
  voteCount: number
  createdAt: string
}

interface VoteDetail {
  id: string
  voterName: string
  voterTeam: string
  reason: string
  createdAt: string
}

interface ProjectData {
  project: ProjectDetail
  votes: VoteDetail[]
  userHasVoted: boolean
  userVote?: {
    id: string
    reason: string
  }
}

export default function ProjectDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [projectData, setProjectData] = useState<ProjectData | null>(null)
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [voteReason, setVoteReason] = useState('')
  const [showVoteForm, setShowVoteForm] = useState(false)
  const [projectId, setProjectId] = useState<string>('')

  useEffect(() => {
    const initParams = async () => {
      const { id } = await params
      setProjectId(id)
    }
    initParams()
  }, [params])

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'unauthenticated') {
      router.push('/sign-in')
      return
    }
    if (!projectId) return

    fetchProjectDetail()
  }, [status, router, projectId])

  const fetchProjectDetail = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/projects/${projectId}`)
      if (response.ok) {
        const data = await response.json()
        setProjectData(data)
      } else if (response.status === 404) {
        toast.error('项目不存在')
        router.push('/app/dashboard')
      } else {
        toast.error('获取项目详情失败')
      }
    } catch (error) {
      console.error('获取项目详情失败:', error)
      toast.error('获取项目详情失败')
    } finally {
      setLoading(false)
    }
  }

  const handleVote = async () => {
    if (!voteReason.trim()) {
      toast.error('请填写投票理由')
      return
    }

    if (voteReason.trim().length < 10) {
      toast.error('投票理由至少需要10个字符')
      return
    }

    try {
      setVoting(true)
      const response = await fetch('/api/votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          projectId: projectId,
          reason: voteReason.trim(),
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('投票成功！')
        setShowVoteForm(false)
        setVoteReason('')
        fetchProjectDetail() // 重新获取数据
      } else {
        toast.error(data.error || '投票失败')
      }
    } catch (error) {
      console.error('投票失败:', error)
      toast.error('网络错误，请稍后重试')
    } finally {
      setVoting(false)
    }
  }

  const canVote = () => {
    if (!projectData) return false

    // 检查是否已投票
    if (projectData.userHasVoted) return false

    // 检查是否为自己的项目
    // 确保 teamMembers 是数组
    const teamMembers = Array.isArray(projectData.project.teamMembers)
      ? projectData.project.teamMembers
      : []

    const isOwnProject = projectData.project.submitterName === session?.user?.name ||
      teamMembers.some(member => member.email === session?.user?.email)

    return !isOwnProject
  }

  const canEdit = () => {
    if (!projectData || !session?.user) return false

    // 检查是否为项目提交者或团队成员
    // 确保 teamMembers 是数组
    const teamMembers = Array.isArray(projectData.project.teamMembers)
      ? projectData.project.teamMembers
      : []

    return projectData.project.submitterName === session.user?.name ||
      teamMembers.some(member => member.email === session.user?.email)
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

  if (!projectData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">项目不存在</h2>
          <p className="text-gray-600 mb-4">您访问的项目可能已被删除或不存在</p>
          <Button asChild>
            <Link href="/app/dashboard">返回仪表板</Link>
          </Button>
        </div>
      </div>
    )
  }

  const { project, votes, userHasVoted, userVote } = projectData

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* 页面标题 */}
        <div className="mb-8">
          <Button variant="ghost" asChild className="mb-4">
            <Link href="/app/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回仪表板
            </Link>
          </Button>
          
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-gray-900 mb-2">
                {project.title}
              </h1>
              <div className="flex items-center gap-4 text-gray-600">
                <div className="flex items-center gap-1">
                  <Users className="h-4 w-4" />
                  <span>{project.submitterName}</span>
                  {project.submitterTeam && (
                    <span className="text-gray-400">· {project.submitterTeam}</span>
                  )}
                </div>
                <div className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-1">
                  <Vote className="h-4 w-4" />
                  <span>{project.voteCount} 票</span>
                </div>
              </div>
            </div>
            
            {canEdit() && (
              <Button variant="outline" asChild>
                <Link href={`/app/projects/${project.id}/edit`}>
                  <Edit className="h-4 w-4 mr-2" />
                  编辑项目
                </Link>
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* 主要内容 */}
          <div className="lg:col-span-2 space-y-6">
            {/* 项目信息 */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>项目详情</CardTitle>
                    <CardDescription>
                      {project.category && (
                        <Badge variant="outline" className="mt-2">
                          {project.category}
                        </Badge>
                      )}
                    </CardDescription>
                  </div>
                  {userHasVoted && (
                    <Badge variant="default" className="flex items-center gap-1">
                      <CheckCircle className="h-3 w-3" />
                      已投票
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">项目描述</h3>
                  <p className="text-gray-700 whitespace-pre-wrap">{project.description}</p>
                </div>

                {project.tags.length > 0 && (
                  <div>
                    <h3 className="font-medium mb-2">技术标签</h3>
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <Badge key={tag} variant="secondary">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {project.demoLink && (
                  <div>
                    <h3 className="font-medium mb-2">演示链接</h3>
                    <Button variant="outline" asChild>
                      <a href={project.demoLink} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        查看演示
                      </a>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 团队成员 */}
            <Card>
              <CardHeader>
                <CardTitle>团队成员</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {project.teamMembers.map((member, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                      <div>
                        <div className="font-medium">{member.name}</div>
                        <div className="text-sm text-gray-500">{member.email}</div>
                      </div>
                      <Badge variant="outline">{member.role}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 侧边栏 */}
          <div className="space-y-6">
            {/* 投票区域 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Vote className="h-5 w-5" />
                  投票
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userHasVoted ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 text-green-600">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-medium">您已投票</span>
                    </div>
                    {userVote && (
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="text-sm font-medium text-green-800 mb-1">您的投票理由：</div>
                        <div className="text-sm text-green-700">{userVote.reason}</div>
                      </div>
                    )}
                  </div>
                ) : canVote() ? (
                  <div className="space-y-4">
                    {!showVoteForm ? (
                      <Button
                        onClick={() => setShowVoteForm(true)}
                        className="w-full"
                      >
                        <Vote className="h-4 w-4 mr-2" />
                        为此项目投票
                      </Button>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="voteReason">投票理由 *</Label>
                          <Textarea
                            id="voteReason"
                            value={voteReason}
                            onChange={(e) => setVoteReason(e.target.value)}
                            placeholder="请详细说明您投票的理由和评价（至少10个字符）"
                            rows={4}
                          />
                          <p className="text-xs text-gray-500">
                            {voteReason.length}/10 字符（最少）
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            onClick={handleVote}
                            disabled={voting || voteReason.trim().length < 10}
                            className="flex-1"
                          >
                            {voting ? '投票中...' : '确认投票'}
                          </Button>
                          <Button
                            variant="outline"
                            onClick={() => {
                              setShowVoteForm(false)
                              setVoteReason('')
                            }}
                            disabled={voting}
                          >
                            取消
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">
                      {Array.isArray(project.teamMembers) && project.teamMembers.some(member => member.email === session?.user?.email)
                        ? '不能给自己的项目投票'
                        : '您已投过票或无投票权限'}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* 投票统计 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  投票统计
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">总投票数</span>
                    <span className="font-bold text-lg text-blue-600">{project.voteCount}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">投票评价</span>
                    <span className="font-medium">{votes.length} 条</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* 投票评价 */}
        <div className="mt-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                投票评价 ({votes.length})
              </CardTitle>
              <CardDescription>
                查看其他用户对此项目的评价
              </CardDescription>
            </CardHeader>
            <CardContent>
              {votes.length > 0 ? (
                <div className="space-y-4">
                  {votes.map((vote) => (
                    <div key={vote.id} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{vote.voterName}</span>
                          {vote.voterTeam && (
                            <span className="text-sm text-gray-500">· {vote.voterTeam}</span>
                          )}
                        </div>
                        <span className="text-sm text-gray-400">
                          {new Date(vote.createdAt).toLocaleString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{vote.reason}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">暂无投票评价</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
