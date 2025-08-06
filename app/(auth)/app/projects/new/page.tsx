'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import { ArrowLeft, Plus, X } from 'lucide-react'

interface TeamMember {
  name: string
  email: string
  role: string
}

const PROJECT_CATEGORIES = [
  'Web应用',
  '移动应用',
  '人工智能',
  '数据分析',
  '游戏开发',
  '物联网',
  '区块链',
  '其他'
]

export default function NewProjectPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    demoLink: '',
    category: '',
  })
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([
    { name: session?.user?.name || '', email: session?.user?.email || '', role: '项目负责人' }
  ])
  const [tags, setTags] = useState<string[]>([])
  const [newTag, setNewTag] = useState('')

  if (status === 'loading') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">加载中...</p>
        </div>
      </div>
    )
  }

  if (status === 'unauthenticated') {
    router.push('/sign-in')
    return null
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleCategoryChange = (value: string) => {
    setFormData({
      ...formData,
      category: value,
    })
  }

  const addTeamMember = () => {
    setTeamMembers([...teamMembers, { name: '', email: '', role: '' }])
  }

  const removeTeamMember = (index: number) => {
    if (index === 0) return // 不能删除项目负责人
    setTeamMembers(teamMembers.filter((_, i) => i !== index))
  }

  const updateTeamMember = (index: number, field: keyof TeamMember, value: string) => {
    const updated = teamMembers.map((member, i) => 
      i === index ? { ...member, [field]: value } : member
    )
    setTeamMembers(updated)
  }

  const addTag = () => {
    if (newTag.trim() && !tags.includes(newTag.trim())) {
      setTags([...tags, newTag.trim()])
      setNewTag('')
    }
  }

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.title.trim() || !formData.description.trim()) {
      toast.error('请填写项目标题和描述')
      return
    }

    if (!formData.category) {
      toast.error('请选择项目分类')
      return
    }

    // 验证团队成员信息
    const validMembers = teamMembers.filter(member => 
      member.name.trim() && member.email.trim()
    )

    if (validMembers.length === 0) {
      toast.error('请至少添加一个团队成员')
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/projects', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title: formData.title.trim(),
          description: formData.description.trim(),
          demoLink: formData.demoLink.trim() || null,
          category: formData.category,
          teamMembers: validMembers,
          tags,
        }),
      })

      const data = await response.json()

      if (response.ok) {
        toast.success('项目提交成功！')
        router.push('/app/dashboard?tab=projects')
      } else {
        toast.error(data.error || '项目提交失败')
      }
    } catch (error) {
      console.error('提交项目失败:', error)
      toast.error('网络错误，请稍后重试')
    } finally {
      setIsLoading(false)
    }
  }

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
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            提交新项目
          </h1>
          <p className="text-gray-600">
            填写项目信息，参与投票评选
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 基本信息 */}
          <Card>
            <CardHeader>
              <CardTitle>基本信息</CardTitle>
              <CardDescription>
                填写项目的基本信息
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="title">项目标题 *</Label>
                <Input
                  id="title"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="请输入项目标题"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">项目描述 *</Label>
                <Textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  placeholder="详细描述您的项目，包括功能特点、技术亮点等"
                  rows={6}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="category">项目分类 *</Label>
                <Select value={formData.category} onValueChange={handleCategoryChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="选择项目分类" />
                  </SelectTrigger>
                  <SelectContent>
                    {PROJECT_CATEGORIES.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="demoLink">演示链接</Label>
                <Input
                  id="demoLink"
                  name="demoLink"
                  type="url"
                  value={formData.demoLink}
                  onChange={handleInputChange}
                  placeholder="https://example.com (可选)"
                />
              </div>
            </CardContent>
          </Card>

          {/* 团队成员 */}
          <Card>
            <CardHeader>
              <CardTitle>团队成员</CardTitle>
              <CardDescription>
                添加项目团队成员信息
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {teamMembers.map((member, index) => (
                <div key={index} className="flex gap-4 items-end p-4 border rounded-lg">
                  <div className="flex-1 space-y-2">
                    <Label>姓名 *</Label>
                    <Input
                      value={member.name}
                      onChange={(e) => updateTeamMember(index, 'name', e.target.value)}
                      placeholder="成员姓名"
                      disabled={index === 0}
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>邮箱 *</Label>
                    <Input
                      type="email"
                      value={member.email}
                      onChange={(e) => updateTeamMember(index, 'email', e.target.value)}
                      placeholder="成员邮箱"
                      disabled={index === 0}
                      required
                    />
                  </div>
                  <div className="flex-1 space-y-2">
                    <Label>角色</Label>
                    <Input
                      value={member.role}
                      onChange={(e) => updateTeamMember(index, 'role', e.target.value)}
                      placeholder="成员角色"
                      disabled={index === 0}
                    />
                  </div>
                  {index > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeTeamMember(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                onClick={addTeamMember}
                className="w-full"
              >
                <Plus className="h-4 w-4 mr-2" />
                添加团队成员
              </Button>
            </CardContent>
          </Card>

          {/* 项目标签 */}
          <Card>
            <CardHeader>
              <CardTitle>项目标签</CardTitle>
              <CardDescription>
                添加项目相关的技术标签
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="输入标签名称"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
                />
                <Button type="button" onClick={addTag}>
                  添加
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <X 
                      className="h-3 w-3 cursor-pointer" 
                      onClick={() => removeTag(tag)}
                    />
                  </Badge>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* 提交按钮 */}
          <div className="flex gap-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading ? '提交中...' : '提交项目'}
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link href="/app/dashboard">
                取消
              </Link>
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
