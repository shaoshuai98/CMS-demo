# 投票系统 (Voting System)

一个基于 Next.js 和 PostgreSQL 的现代化投票系统，支持实名投票、防自投、投票理由等功能。

## 🚀 功能特性

### 核心投票规则
- ✅ **3票限制**: 每位参与者拥有3票投票权
- ✅ **防自投**: 不能给自己的项目投票
- ✅ **实名投票**: 表达投票依据和评价（强制性要求）
- ✅ **实时统计**: 投票结果实时更新和排名

### 系统功能

#### 1. 用户管理
- ✅ 参与者注册与身份验证（实名制）
- ✅ 项目提交者与投票者角色区分
- ✅ 个人资料管理（姓名、联系方式、所属团队等）

#### 2. 项目管理
- ✅ 项目提交功能（标题、描述、团队成员、演示链接）
- ✅ 项目分类/标签（可按技术领域、应用场景等分类）
- ✅ 项目展示页面（包含完整项目信息和评分情况）

#### 3. 投票机制
- ✅ 每用户3票限制的实现与验证
- ✅ 防止自投机制（系统自动识别项目成员）
- ✅ 投票理由/评价的文字输入（强制性要求）

#### 4. 结果统计与展示
- ✅ 实时票数统计与排名
- ✅ 各评分维度的分析图表
- ✅ 评价内容的汇总展示
- ✅ 最终结果公布与导出功能

#### 5. 管理员后台
- ✅ 用户管理（查看、屏蔽用户）
- ✅ 项目管理（查看、屏蔽项目）
- ✅ 投票系统控制（开启/关闭投票、设置投票数限制）
- ✅ 投票记录监控和统计分析

## 🛠️ 技术栈

- **前端**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **后端**: Next.js API Routes, NextAuth.js
- **数据库**: PostgreSQL, Drizzle ORM
- **UI组件**: Radix UI, Shadcn/ui
- **状态管理**: Zustand
- **表单处理**: React Hook Form, Zod
- **通知**: Sonner (Toast)

## 📦 安装和运行

### 环境要求
- Node.js 18+
- PostgreSQL 12+
- pnpm (推荐) 或 npm

### 1. 克隆项目
```bash
git clone <repository-url>
cd voting-system
```

### 2. 安装依赖
```bash
pnpm install
```

### 3. 环境配置
复制 `.env.local` 文件并配置数据库连接：

```env
# Database
DATABASE_URL="postgresql://postgres:123456@localhost:5432/voting_system"

# NextAuth.js for Users
NEXTAUTH_SECRET="your-secret-key-here-change-in-production"
NEXTAUTH_URL="http://localhost:3000"

# Admin Auth
ADMIN_NEXTAUTH_SECRET="your-admin-secret-key-here-change-in-production"
```

### 4. 数据库设置
```bash
# 创建数据库
pnpm tsx scripts/create-db.ts

# 生成数据库迁移
pnpm db:generate

# 执行迁移
pnpm db:push

# 初始化种子数据
pnpm db:seed
```

### 5. 启动开发服务器
```bash
pnpm dev
```

访问 http://localhost:3000

## 🧪 测试

运行系统功能测试：
```bash
pnpm tsx scripts/test-system.ts
```

## 👥 默认账号

### 管理员账号
- **用户名**: admin
- **密码**: admin123456
- **登录地址**: http://localhost:3000/admin/sign-in

### 测试用户账号
测试脚本会创建以下用户：
1. **测试用户1**
   - 邮箱: test1@example.com
   - 密码: password123
   - 团队: 测试团队A

2. **测试用户2**
   - 邮箱: test2@example.com
   - 密码: password123
   - 团队: 测试团队B

3. **测试用户3**
   - 邮箱: test3@example.com
   - 密码: password123
   - 团队: 测试团队C

**用户登录地址**: http://localhost:3000/sign-in

## 📱 页面结构

### 用户端
- `/` - 首页
- `/sign-in` - 用户登录
- `/sign-up` - 用户注册
- `/app/dashboard` - 用户仪表板
- `/app/projects/new` - 提交新项目
- `/app/projects/[id]` - 项目详情页
- `/app/voting` - 投票页面
- `/app/results` - 投票结果页面

### 管理员端
- `/admin/sign-in` - 管理员登录
- `/admin/dashboard` - 管理员仪表板
  - 概览 - 系统统计概览
  - 用户管理 - 管理所有用户
  - 项目管理 - 管理所有项目
  - 投票管理 - 投票系统控制和监控
  - 管理员设置 - 管理员账号设置

## 🔒 安全特性

- ✅ 密码加密存储 (bcrypt)
- ✅ JWT 身份验证
- ✅ CSRF 保护
- ✅ SQL 注入防护 (Drizzle ORM)
- ✅ 输入验证和清理
- ✅ 防止自投票机制
- ✅ 投票数量限制验证

## 📊 数据库结构

### 主要表结构
- `users` - 用户表
- `admin_users` - 管理员表
- `projects` - 项目表
- `votes` - 投票表
- `voting_system_status` - 投票系统状态表

## 🚀 部署

### 生产环境配置
1. 设置生产环境变量
2. 配置生产数据库
3. 构建应用：`pnpm build`
4. 启动应用：`pnpm start`

### Docker 部署
```bash
# 构建镜像
docker build -t voting-system .

# 运行容器
docker run -p 3000:3000 voting-system
```

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 支持

如有问题，请提交 Issue 或联系开发团队。
