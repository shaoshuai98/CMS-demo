'use client'

import { useState, useEffect } from 'react'
import { AdminPageLayout } from '../components/admin-page-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Switch } from '@/components/ui/switch'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'
import { 
  Vote, 
  Settings, 
  TrendingUp, 
  Users, 
  BarChart3,
  Calendar,
  MessageSquare
} from 'lucide-react'

interface VotingSystemStatus {
  id: string
  isVotingEnabled: boolean
  maxVotesPerUser: number
  updatedAt: string
}

interface VoteRecord {
  id: string
  projectTitle: string
  voterName: string
  reason: string
  createdAt: string
}

interface VotingStats {
  totalVotes: number
  totalVoters: number
  averageVotesPerUser: number
  topProjects: Array<{
    title: string
    voteCount: number
  }>
}

interface VotingPageProps {
  onNavigate: (tabId: string) => void
}

export function VotingPage({ onNavigate }: VotingPageProps) {
  const [systemStatus, setSystemStatus] = useState<VotingSystemStatus | null>(null)
  const [votingStats, setVotingStats] = useState<VotingStats | null>(null)
  const [recentVotes, setRecentVotes] = useState<VoteRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)
  const [maxVotes, setMaxVotes] = useState(3)

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      
      // 获取投票系统状态
      const statusResponse = await fetch('/api/admin/voting/status')
      if (statusResponse.ok) {
        const statusData = await statusResponse.json()
        setSystemStatus(statusData)
        setMaxVotes(statusData.maxVotesPerUser)
      }

      // 获取投票统计
      const statsResponse = await fetch('/api/admin/voting/stats')
      if (statsResponse.ok) {
        const statsData = await statsResponse.json()
        setVotingStats(statsData)
      }

      // 获取最近投票记录
      const votesResponse = await fetch('/api/admin/voting/recent')
      if (votesResponse.ok) {
        const votesData = await votesResponse.json()
        setRecentVotes(votesData)
      }
    } catch (error) {
      console.error('获取数据失败:', error)
      toast.error('获取数据失败')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleVoting = async (enabled: boolean) => {
    try {
      setUpdating(true)
      const response = await fetch('/api/admin/voting/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isVotingEnabled: enabled }),
      })

      if (response.ok) {
        toast.success(enabled ? '投票系统已开启' : '投票系统已关闭')
        fetchData()
      } else {
        const data = await response.json()
        toast.error(data.error || '操作失败')
      }
    } catch (error) {
      console.error('操作失败:', error)
      toast.error('操作失败')
    } finally {
      setUpdating(false)
    }
  }

  const handleUpdateMaxVotes = async () => {
    if (maxVotes < 1 || maxVotes > 10) {
      toast.error('每人最大投票数应在1-10之间')
      return
    }

    try {
      setUpdating(true)
      const response = await fetch('/api/admin/voting/max-votes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ maxVotesPerUser: maxVotes }),
      })

      if (response.ok) {
        toast.success('最大投票数已更新')
        fetchData()
      } else {
        const data = await response.json()
        toast.error(data.error || '更新失败')
      }
    } catch (error) {
      console.error('更新失败:', error)
      toast.error('更新失败')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <AdminPageLayout title="投票管理" description="管理投票系统设置和监控投票活动">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </AdminPageLayout>
    )
  }

  return (
    <AdminPageLayout title="投票管理" description="管理投票系统设置和监控投票活动">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总投票数</CardTitle>
            <Vote className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{votingStats?.totalVotes || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">参与投票人数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{votingStats?.totalVoters || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">平均投票数</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {votingStats?.averageVotesPerUser?.toFixed(1) || '0.0'}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">系统状态</CardTitle>
            <Settings className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Badge variant={systemStatus?.isVotingEnabled ? "default" : "secondary"}>
              {systemStatus?.isVotingEnabled ? '开放中' : '已关闭'}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* 投票系统设置 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="h-5 w-5" />
              系统设置
            </CardTitle>
            <CardDescription>
              控制投票系统的基本设置
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label className="text-base">投票系统状态</Label>
                <div className="text-sm text-muted-foreground">
                  开启或关闭投票功能
                </div>
              </div>
              <Switch
                checked={systemStatus?.isVotingEnabled || false}
                onCheckedChange={handleToggleVoting}
                disabled={updating}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="maxVotes">每人最大投票数</Label>
              <div className="flex gap-2">
                <Input
                  id="maxVotes"
                  type="number"
                  min="1"
                  max="10"
                  value={maxVotes}
                  onChange={(e) => setMaxVotes(parseInt(e.target.value) || 1)}
                  className="w-24"
                />
                <Button 
                  onClick={handleUpdateMaxVotes}
                  disabled={updating || maxVotes === systemStatus?.maxVotesPerUser}
                >
                  更新
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">
                当前设置：{systemStatus?.maxVotesPerUser || 3} 票
              </div>
            </div>

            {systemStatus && (
              <div className="text-sm text-muted-foreground">
                最后更新：{new Date(systemStatus.updatedAt).toLocaleString()}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 热门项目 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              热门项目
            </CardTitle>
            <CardDescription>
              按投票数排序的前5个项目
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {votingStats?.topProjects?.slice(0, 5).map((project, index) => (
                <div key={project.title} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                      index === 0 ? 'bg-yellow-100 text-yellow-800' :
                      index === 1 ? 'bg-gray-100 text-gray-800' :
                      index === 2 ? 'bg-orange-100 text-orange-800' :
                      'bg-blue-100 text-blue-800'
                    }`}>
                      {index + 1}
                    </div>
                    <span className="font-medium truncate">{project.title}</span>
                  </div>
                  <div className="flex items-center gap-1 text-sm text-gray-500">
                    <Vote className="h-4 w-4" />
                    {project.voteCount}
                  </div>
                </div>
              ))}
              {(!votingStats?.topProjects || votingStats.topProjects.length === 0) && (
                <p className="text-gray-500 text-center py-4">暂无投票数据</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 最近投票记录 */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            最近投票记录
          </CardTitle>
          <CardDescription>
            最新的投票活动和评价
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>项目</TableHead>
                  <TableHead>投票者</TableHead>
                  <TableHead>投票理由</TableHead>
                  <TableHead>时间</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentVotes.map((vote) => (
                  <TableRow key={vote.id}>
                    <TableCell className="font-medium">
                      {vote.projectTitle}
                    </TableCell>
                    <TableCell>{vote.voterName}</TableCell>
                    <TableCell className="max-w-xs">
                      <div className="truncate" title={vote.reason}>
                        {vote.reason}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-sm text-gray-500">
                        <Calendar className="h-4 w-4" />
                        {new Date(vote.createdAt).toLocaleString()}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>

            {recentVotes.length === 0 && (
              <div className="text-center py-8">
                <p className="text-gray-500">暂无投票记录</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </AdminPageLayout>
  )
}
