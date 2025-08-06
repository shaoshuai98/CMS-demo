'use client'

import { useState, useEffect } from 'react'
import { User, Mail, Calendar, Shield, Vote, ArrowLeft, Edit, Ban, CheckCircle } from 'lucide-react'
import { AdminPageLayout } from '../components/admin-page-layout'
import { ActionBar, ActionBarButton } from '../components/action-bar'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { toast } from 'sonner'

interface UserDetail {
  id: string
  username: string
  name: string
  email: string
  isBlocked: boolean
  createdAt: string
  updatedAt: string
}

interface UserDetailPageProps {
  userId: string
  onBack: () => void
  onNavigate?: (tabId: string) => void
}

export function UserDetailPage({ userId, onBack, onNavigate }: UserDetailPageProps) {
  const [user, setUser] = useState<UserDetail | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUpdating, setIsUpdating] = useState(false)

  useEffect(() => {
    fetchUserDetail()
  }, [userId])

  const fetchUserDetail = async () => {
    try {
      setIsLoading(true)
      const response = await fetch('/api/admin/users')
      if (response.ok) {
        const users = await response.json()
        const foundUser = users.find((u: any) => u.id === userId)
        if (foundUser) {
          setUser(foundUser)
        } else {
          toast.error('用户不存在')
        }
      }
    } catch (error) {
      console.error('获取用户详情失败:', error)
      toast.error('获取用户详情失败')
    } finally {
      setIsLoading(false)
    }
  }


  const handleToggleUserStatus = async () => {
    if (!user) return

    try {
      setIsUpdating(true)
      const response = await fetch('/api/admin/users', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          isBlocked: !user.isBlocked
        })
      })

      if (response.ok) {
        setUser(prev => prev ? { ...prev, isBlocked: !prev.isBlocked } : null)
        toast.success(user.isBlocked ? '用户已解除屏蔽' : '用户已屏蔽')
      } else {
        toast.error('操作失败')
      }
    } catch (error) {
      console.error('更新用户状态失败:', error)
      toast.error('操作失败')
    } finally {
      setIsUpdating(false)
    }
  }

  if (isLoading) {
    return (
      <AdminPageLayout
        breadcrumbs={[
          { label: '用户管理', icon: User, onClick: onBack },
          { label: '用户详情' }
        ]}
        onNavigate={onNavigate}
      >
        <ActionBar
          title="用户详情"
          description="加载中..."
        />
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      </AdminPageLayout>
    )
  }

  if (!user) {
    return (
      <AdminPageLayout
        breadcrumbs={[
          { label: '用户管理', icon: User, onClick: onBack },
          { label: '用户详情' }
        ]}
        onNavigate={onNavigate}
      >
        <ActionBar
          title="用户详情"
          description="用户不存在"
          actions={
            <ActionBarButton variant="outline" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              返回用户列表
            </ActionBarButton>
          }
        />
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">用户不存在或已被删除</p>
          </CardContent>
        </Card>
      </AdminPageLayout>
    )
  }

  return (
    <AdminPageLayout
      breadcrumbs={[
        { label: '用户管理', icon: User, onClick: onBack },
        { label: '用户详情' }
      ]}
      onNavigate={onNavigate}
    >
      <div className="space-y-6">
        {/* ActionBar - 标题和操作按钮 */}
        <ActionBar
          title={`用户详情 - ${user.name}`}
          description={`查看和管理用户 ${user.username} 的详细信息`}
          actions={
            <>
              <ActionBarButton variant="outline" onClick={onBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                返回列表
              </ActionBarButton>
              <ActionBarButton variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                编辑用户
              </ActionBarButton>
              <ActionBarButton
                variant={user.isBlocked ? "default" : "destructive"}
                onClick={handleToggleUserStatus}
                disabled={isUpdating}
              >
                {user.isBlocked ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    解除屏蔽
                  </>
                ) : (
                  <>
                    <Ban className="h-4 w-4 mr-2" />
                    屏蔽用户
                  </>
                )}
              </ActionBarButton>
            </>
          }
        />
        {/* 用户基本信息 */}
        <Card>
          <CardHeader>
            <CardTitle>基本信息</CardTitle>
            <CardDescription>用户的基本资料和账户状态</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-start space-x-6">
              <Avatar className="h-20 w-20">
                <AvatarFallback className="text-2xl">
                  {user.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1 space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">用户名</span>
                    </div>
                    <p className="font-medium">{user.username}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">姓名</span>
                    </div>
                    <p className="font-medium">{user.name}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Mail className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">邮箱</span>
                    </div>
                    <p className="font-medium">{user.email}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">账户状态</span>
                    </div>
                    <Badge variant={user.isBlocked ? "destructive" : "default"}>
                      {user.isBlocked ? "已屏蔽" : "正常"}
                    </Badge>
                  </div>
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">注册时间</span>
                    </div>
                    <p className="text-sm">
                      {new Date(user.createdAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span className="text-sm text-gray-600">最后更新</span>
                    </div>
                    <p className="text-sm">
                      {new Date(user.updatedAt).toLocaleString('zh-CN')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

      </div>
    </AdminPageLayout>
  )
}
