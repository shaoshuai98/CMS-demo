'use client'

import { useState, useEffect } from 'react'
import { AdminPageLayout } from '../components/admin-page-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { toast } from 'sonner'
import { 
  Search, 
  Filter, 
  Eye, 
  Ban, 
  CheckCircle, 
  Users, 
  Calendar,
  Vote,
  ExternalLink
} from 'lucide-react'

interface Project {
  id: string
  title: string
  description: string
  teamMembers: string
  demoLink?: string
  category: string
  tags?: string
  submitterId: string
  submitterName: string
  isBlocked: boolean
  createdAt: string
  voteCount: number
}

interface ProjectsPageProps {
  onNavigate: (tabId: string) => void
}

export function ProjectsPage({ onNavigate }: ProjectsPageProps) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/admin/projects')
      if (response.ok) {
        const data = await response.json()
        setProjects(data)
      } else {
        toast.error('获取项目列表失败')
      }
    } catch (error) {
      console.error('获取项目列表失败:', error)
      toast.error('获取项目列表失败')
    } finally {
      setLoading(false)
    }
  }

  const handleToggleBlock = async (projectId: string, isBlocked: boolean) => {
    try {
      const response = await fetch(`/api/admin/projects/${projectId}/toggle-block`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isBlocked: !isBlocked }),
      })

      if (response.ok) {
        toast.success(isBlocked ? '项目已解除屏蔽' : '项目已屏蔽')
        fetchProjects()
      } else {
        const data = await response.json()
        toast.error(data.error || '操作失败')
      }
    } catch (error) {
      console.error('操作失败:', error)
      toast.error('操作失败')
    }
  }

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         project.submitterName.toLowerCase().includes(searchTerm.toLowerCase())
    
    const matchesStatus = statusFilter === 'all' || 
                         (statusFilter === 'active' && !project.isBlocked) ||
                         (statusFilter === 'blocked' && project.isBlocked)
    
    const matchesCategory = categoryFilter === 'all' || project.category === categoryFilter

    return matchesSearch && matchesStatus && matchesCategory
  })

  const categories = Array.from(new Set(projects.map(p => p.category).filter(Boolean)))

  const stats = {
    total: projects.length,
    active: projects.filter(p => !p.isBlocked).length,
    blocked: projects.filter(p => p.isBlocked).length,
    totalVotes: projects.reduce((sum, p) => sum + p.voteCount, 0)
  }

  return (
    <AdminPageLayout title="项目管理" description="管理所有提交的项目">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总项目数</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">活跃项目</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{stats.active}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">已屏蔽</CardTitle>
            <Ban className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{stats.blocked}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">总投票数</CardTitle>
            <Vote className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{stats.totalVotes}</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选和搜索 */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>筛选项目</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="搜索项目标题或提交者..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="active">活跃</SelectItem>
                <SelectItem value="blocked">已屏蔽</SelectItem>
              </SelectContent>
            </Select>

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
          </div>
        </CardContent>
      </Card>

      {/* 项目列表 */}
      <Card>
        <CardHeader>
          <CardTitle>项目列表</CardTitle>
          <CardDescription>
            共 {filteredProjects.length} 个项目
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-gray-600">加载中...</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>项目信息</TableHead>
                    <TableHead>分类</TableHead>
                    <TableHead>提交者</TableHead>
                    <TableHead>投票数</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>创建时间</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredProjects.map((project) => (
                    <TableRow key={project.id}>
                      <TableCell>
                        <div className="max-w-xs">
                          <div className="font-medium truncate">{project.title}</div>
                          <div className="text-sm text-gray-500 truncate">
                            {project.description}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{project.category}</Badge>
                      </TableCell>
                      <TableCell>{project.submitterName}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Vote className="h-4 w-4 text-blue-600" />
                          {project.voteCount}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={project.isBlocked ? "destructive" : "default"}>
                          {project.isBlocked ? '已屏蔽' : '活跃'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm text-gray-500">
                          <Calendar className="h-4 w-4" />
                          {new Date(project.createdAt).toLocaleDateString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setSelectedProject(project)}
                              >
                                <Eye className="h-4 w-4" />
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="max-w-2xl">
                              <DialogHeader>
                                <DialogTitle>{selectedProject?.title}</DialogTitle>
                                <DialogDescription>
                                  项目详细信息
                                </DialogDescription>
                              </DialogHeader>
                              {selectedProject && (
                                <div className="space-y-4">
                                  <div>
                                    <h4 className="font-medium mb-2">项目描述</h4>
                                    <p className="text-sm text-gray-600">
                                      {selectedProject.description}
                                    </p>
                                  </div>
                                  
                                  <div>
                                    <h4 className="font-medium mb-2">团队成员</h4>
                                    <div className="text-sm text-gray-600">
                                      {JSON.parse(selectedProject.teamMembers).map((member: any, index: number) => (
                                        <div key={index} className="flex justify-between py-1">
                                          <span>{member.name}</span>
                                          <span className="text-gray-400">{member.role}</span>
                                        </div>
                                      ))}
                                    </div>
                                  </div>

                                  {selectedProject.demoLink && (
                                    <div>
                                      <h4 className="font-medium mb-2">演示链接</h4>
                                      <a 
                                        href={selectedProject.demoLink} 
                                        target="_blank" 
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:underline flex items-center gap-1"
                                      >
                                        <ExternalLink className="h-4 w-4" />
                                        {selectedProject.demoLink}
                                      </a>
                                    </div>
                                  )}

                                  {selectedProject.tags && (
                                    <div>
                                      <h4 className="font-medium mb-2">标签</h4>
                                      <div className="flex flex-wrap gap-1">
                                        {JSON.parse(selectedProject.tags).map((tag: string) => (
                                          <Badge key={tag} variant="secondary">
                                            {tag}
                                          </Badge>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}
                            </DialogContent>
                          </Dialog>

                          <Button
                            variant={project.isBlocked ? "default" : "destructive"}
                            size="sm"
                            onClick={() => handleToggleBlock(project.id, project.isBlocked)}
                          >
                            {project.isBlocked ? (
                              <CheckCircle className="h-4 w-4" />
                            ) : (
                              <Ban className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {filteredProjects.length === 0 && (
                <div className="text-center py-8">
                  <p className="text-gray-500">没有找到匹配的项目</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </AdminPageLayout>
  )
}
