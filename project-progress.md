# DailyFlow 项目进度备份

> 本文件是项目进度的完整快照，用于「意外中断后能直接继续」。
> 最后更新：2026-12-10（部署 EdgeOne + 性能优化之后）

---

## 一、项目概述

- **产品**：DailyFlow —— 个人成长与时间管理（记录 · 反思 · 规划 · 成长）
- **产品形态**：移动端优先的 Web App，底部四个导航：每日回顾 / 每日计划 / 统计 / 我的
- **核心文档**：`PRD.md`（产品需求）、`技术方案.md`（技术方案）、`部署教程.md`（部署上线）
- **技术栈**：Next.js 16.5.1 + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui + Supabase（数据库 + 认证）+ Recharts（图表）+ nextjs-toploader（顶部进度条）
- **部署**：GitHub（dreamer-fei/time-manager）+ EdgeOne Makers；域名走阿里云 + ICP 备案
- **硬性约束**：移动端优先、多用户登录与数据隔离（RLS）、第一阶段不接任何大模型 API

---

## 二、当前进度总览

### 已完成 ✅
- 阶段 0：项目初始化、Supabase 接入、建表 + RLS + 授权
- 阶段 1：App 外壳（底部导航 + 登录拦截）、注册 / 登录 / 退出
- 阶段 2：每日回顾（复盘逐条列举 + 时间黑洞增删改 + 饼图 + 历史回顾 + 复盘状态徽标）
- 阶段 3：每日计划（任务增删改 + 四象限优先级 + 完成率 + 时间轴 + 冲突提示）
- 阶段 4：统计数据（本周/本月任务完成率 + 时间损耗饼图 + 每日趋势图）
- 阶段 5：个人中心（昵称修改 + 账户信息 + 退出）、删除账号、数据隔离验证
- 附加：中英文双语（语言切换，默认中文）
- 阶段 6-1：网络异常状态、骨架屏、性能优化
- 阶段 6-2（部分）：已部署到 EdgeOne Makers（含一系列 EdgeOne 兼容性适配与性能优化）

### 任务清单状态

| 任务 | 内容 | 状态 |
|---|---|---|
| 0-1 | 初始化项目 | ✅ 完成 |
| 0-2 | 接 Supabase + 建表 | ✅ 完成 |
| 1-1 | 底部导航 + 登录拦截 | ✅ 完成（登录拦截后改为客户端守卫） |
| 1-2 | 注册 / 登录 / 退出 | ✅ 完成 |
| 2-1 | 复盘文字（日期切换 + 自动保存） | ✅ 完成（逐条列举） |
| 2-2 | 时间黑洞：新增/修改/删除 | ✅ 完成 |
| 2-3 | 时间黑洞当天饼图 | ✅ 完成 |
| 2-4 | 历史回顾 + 复盘状态徽标 | ✅ 完成 |
| 3-1 | 任务增删改 + 状态 | ✅ 完成 |
| 3-2 | 任务完成率 | ✅ 完成 |
| 3-3 | 时间轴 + 冲突提示 | ✅ 完成 |
| 4-1 | 统计页（本周/本月 + 图表） | ✅ 完成 |
| 5-1 | 个人中心（昵称修改/账户信息/退出） | ✅ 完成 |
| 5-2 | 删除账号 | ✅ 完成 |
| 5-3 | 数据隔离验证 | ✅ 完成（已验证） |
| 6-1 | 移动端适配与状态完善 | ✅ 完成 |
| 6-2 | 部署上线 | 🔄 已部署 EdgeOne Makers（功能可用，性能待优化） |
| 7 | AI 能力 | ⬜ 后续版本 |

---

## 三、已确认的产品决策

1. **任务状态**：三个状态（待完成/已完成/未完成），用户手动点击循环切换。
2. **复盘完成判定**：有文字就算「已复盘」，页面标题右侧显示徽标。
3. **保存方式**：复盘文字自动保存（停顿约 0.8 秒）；时间黑洞/任务用「保存按钮」。
4. **邮箱验证**：MVP 阶段关闭，上线前再开。
5. **删除账号**：MVP 就做（清空数据 + 不可逆提示）。
6. **复盘交互**：可逐条列举，标题「今日高光」「明日改进」。
7. **优先级（四象限法）**：重要且紧急（立即处理）/ 重要不紧急（计划执行）/ 不重要但紧急（尽量简化）/ 不重要不紧急（减少投入）。
8. **语言**：中英文双语，切换在「我的」页，默认中文，存浏览器 localStorage。
9. **导航反馈**：底部导航按下变色 + 顶部加载进度条（nextjs-toploader）。

---

## 四、技术架构与关键决策

- **框架**：Next.js App Router（无 `src/` 目录）。
- **认证**：Supabase Auth（邮箱 + 密码）。**登录拦截在客户端 `AuthGuard`**（本地 `getSession()`，不发网络请求），4 个页面**静态化**（构建时预生成）。
- **数据隔离**：数据库层 RLS（`user_id = auth.uid()`），不靠前端判断。
- **密钥分层**：`publishable key`（`sb_publishable_...`）放浏览器；`service_role`（`sb_secret_...`）只服务端（删除账号用）。都在 `.env.local`（gitignored）。
- **业务日期**：本地时区 YYYY-MM-DD 字符串，工具在 `lib/date.ts`。
- **复盘条目存储**：JSON 数组字符串存 `text` 字段。
- **i18n**：自定义轻量方案（`lib/i18n.ts` 字典 + `LanguageProvider`），存 localStorage。
- **删除账号**：Server Action（`lib/actions.ts`）+ 管理员客户端（`lib/supabase/admin.ts`）。
- **图表**：Recharts（懒加载，`next/dynamic` + ssr:false）。
- **顶部进度条**：nextjs-toploader。
- **登录拦截的演进（重要）**：最初服务端 `getUser()` → 改为服务端 `getSession()`（消除网络请求）→ 最终改为**客户端 AuthGuard + 静态页面**（消除 EdgeOne 云函数冷启动，见「坑」）。

---

## 五、数据库结构（Supabase）

4 张业务表（见 `supabase/migrations/`）：
1. **profiles**：`id`、`nickname`、`created_at`。
2. **daily_reviews**：`id`、`user_id`、`review_date`、`good_things`(JSON)、`improvements`(JSON)、时间戳。唯一约束 `(user_id, review_date)`。
3. **time_waste_records**：`id`、`user_id`、`record_date`、`activity_name`、`category`(social/browsing/procrastination/other)、`duration_minutes`、`start_time`、`end_time`、`note`、时间戳。
4. **tasks**：`id`、`user_id`、`task_date`、`title`、`description`、`priority`(四象限值)、`estimated_duration`、`status`(pending/completed/missed)、`start_time`、`end_time`、`completed_at`、时间戳。

- **tasks.priority 四象限值**：`important-urgent` / `important-not-urgent` / `not-important-urgent` / `not-important-not-urgent`。
- 迁移文件：`0001_init.sql`、`0002_task_priority_migration.sql`。

---

## 六、目录结构（关键部分）

```
app/
  layout.tsx            # 根布局（LanguageProvider + NextTopLoader）
  page.tsx              # 首页 → redirect /review
  auth/login、register/ # 登录、注册页
  (app)/                # 登录后区域
    layout.tsx          # 静态布局：AuthGuard 包裹 + BottomNav（无服务端登录检查）
    review/ plan/ stats/ profile/  # 四个页面（客户端组件）
components/
  ui/                   # shadcn 组件（含 skeleton）
  layout/bottom-nav.tsx # 底部导航（按下反馈）
  shared/date-switcher.tsx、error-state.tsx
  auth/                 # login-form、register-form、logout-button、auth-guard（客户端守卫）
  review/ plan/ stats/  # 各模块组件
  providers/language-provider.tsx
lib/
  i18n.ts               # 中英文案字典 + useI18n
  supabase/client.ts / server.ts / admin.ts
  actions.ts            # 服务端动作（删除账号）
  auth.ts / date.ts / constants.ts / format.ts / utils.ts
supabase/migrations/    # 0001_init.sql + 0002_task_priority_migration.sql
部署教程.md             # 部署上线教程
```

---

## 七、环境与运行

- **Node.js**：v26.15.0，装在 `C:\Program Files\nodejs`（npm 11.21.3）。
- **环境变量**：`.env.local`（gitignored）含 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`。
- **启动开发**：`npm run dev`（端口 3000）。
- **类型检查**：`npx tsc --noEmit`；**构建**：`npm run build`。
- **Git**：`main` 分支，远程 `origin`（github.com/dreamer-fei/time-manager）。
- **部署**：EdgeOne Makers（连 GitHub 自动构建），改代码推 `main` 即自动重新部署。

---

## 八、关键坑与注意事项（非常重要，回来必读）

1. **Next.js 16 中间件改名**：`middleware.ts` 已废弃改名 `proxy.ts`，但当前版本 proxy 编译了不生效。→ 未使用。
2. **`Date.now()` 预渲染报错（非致命）**：客户端组件不要在 SSR 阶段调 `new Date()`。→ 放 `useEffect`。`(app)` 布局曾用 `getUser()` 会触发该警告，现已无服务端登录检查。
3. **EdgeOne 兼容性（重大）**：Next.js 16 的 `cacheComponents` + `partialPrefetching` 在 EdgeOne Makers 上**白屏**（实测）。→ 已从 `next.config.ts` 移除这两个配置。
4. **EdgeOne 云函数冷启动（重大）**：服务端动态渲染（`force-dynamic` + 服务端登录检查）在 EdgeOne 上会触发**云函数冷启动，10 秒以上卡顿**。→ 解决：**登录拦截改为客户端 `AuthGuard`，4 个页面静态化**，切换页面走 CDN 不再经过云函数。
5. **剩余性能问题（未完全解决）**：EdgeOne 上「拉取新页面」这一步**偶发慢**（点导航特效出现但页面不切换、偶尔 2 秒），**本地无此问题** → 属 EdgeOne 平台层面。已加「按下变色 + 顶部进度条」做反馈。真正的提速方案是「滑动单页」改造（见「下一步」）。
6. **Supabase 跨境延迟**：数据库在新加坡，国内浏览器直连跨境取数，内容加载有几百毫秒到 1-2 秒延迟（手机更明显）。与代码无关，是物理距离。
7. **迁移 SQL 顺序**：改 CHECK 约束必须「先 drop 旧约束 → 再 update 数据 → 最后 add 新约束」。
8. **Supabase 授权**：新表需 `grant all on all tables ... to anon, authenticated`。
9. **邮箱验证**：测试前关闭「Confirm email」。
10. **Node 会话中途装**：新终端找不到 node 时重启终端或 `export PATH="/c/Program Files/nodejs:$PATH"`。
11. **密钥格式**：`sb_publishable_...`（anon）/ `sb_secret_...`（service_role）。
12. **退出/登录跳转**：用 `window.location.href`（整页跳转）而非 `router.push`，否则状态残留。
13. **CRLF 警告**：Windows 下 git 提示 `LF will be replaced by CRLF`，无害。

---

## 九、下一步（可选，待用户决定）

1. **性能「滑动单页」改造**：把 4 个独立路由合成一个可左右滑动的单页容器，切换完全本地化（跳过 EdgeOne 拉取），彻底解决线上「点不动/切换慢」。属较大改动，用户暂未决定是否做。
2. **域名备案**：阿里云域名 → 腾讯云 ICP 备案 → EdgeOne 绑定域名（见 `部署教程.md`）。
3. **Supabase 跨境延迟**：若想彻底解决内容加载慢，需换离国内近的数据库（大工程）。
4. **阶段 7 AI 能力**：后续版本。

---

## 十、Git 提交历史（当前，部分）

```
0b662b7 新增顶部加载进度条
8ab6f7c 底部导航新增按下反馈
d775918 登录后预取四个页面路由
c56a27e 登录拦截改为客户端守卫、页面静态化（消除冷启动）
1f40ccf 个人中心 getSession、Recharts 懒加载
9c4e924 回滚到 EdgeOne 兼容版本
f48e4dd 恢复 cacheComponents/partialPrefetching（后又回退）
ca0aec6 提升部署兼容性（关闭实验性功能）
d9cbacb 新增部署教程文档
5a4c62f 更新进度备份：阶段 6-1 完成
9c0fdae 骨架屏
ea73135 网络异常状态
50f4944 登录拦截改 getSession
e93e8c9 更新进度备份
e13fe3f 中英文双语
42e33b6 删除账号
8c2e656 完善个人中心
f476978 统计页
...（更早的历史见之前备份）
```
