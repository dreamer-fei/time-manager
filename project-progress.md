# DailyFlow 项目进度备份

> 本文件是项目进度的完整快照，用于「意外中断后能直接继续」。
> 最后更新：2026-12-10（任务 2-1 完成、复盘改为逐条列举之后）

---

## 一、项目概述

- **产品**：DailyFlow —— 个人成长与时间管理（记录 · 反思 · 规划 · 成长）
- **产品形态**：移动端优先的 Web App，底部四个导航：每日回顾 / 每日计划 / 统计 / 我的
- **核心文档**：`PRD.md`（产品需求）、`技术方案.md`（技术方案与开发计划）
- **技术栈**：Next.js 16.5.1 + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui + Supabase（数据库 + 认证）+ Recharts（后续图表用）
- **部署目标**：GitHub + EdgeOne Makers（后续阶段）
- **硬性约束**：移动端优先、多用户登录与数据隔离（RLS）、第一阶段不接任何大模型 API

---

## 二、当前进度总览

### 已完成 ✅
- 阶段 0：项目初始化、Supabase 接入、建表 + RLS + 授权
- 阶段 1：App 外壳（底部导航 + 登录拦截）、注册 / 登录 / 退出
- 阶段 2（部分）：每日回顾的复盘文字（日期切换 + 逐条列举 + 自动保存）

### 任务清单状态

| 任务 | 内容 | 状态 |
|---|---|---|
| 0-1 | 初始化项目 | ✅ 完成 |
| 0-2 | 接 Supabase + 建表 | ✅ 完成 |
| 1-1 | 底部导航 + 登录拦截 | ✅ 完成 |
| 1-2 | 注册 / 登录 / 退出 | ✅ 完成 |
| 2-1 | 复盘文字（日期切换 + 自动保存） | ✅ 完成（已改为逐条列举） |
| 2-2 | 时间黑洞：新增/修改/删除 | ⏳ **下一步** |
| 2-3 | 时间黑洞当天饼图 | ⬜ 未开始 |
| 2-4 | 历史回顾（按日期查看） | ⬜ 未开始 |
| 3-1 | 任务增删改 + 状态 | ⬜ 未开始 |
| 3-2 | 任务完成率 | ⬜ 未开始 |
| 3-3 | 时间轴 + 冲突提示 | ⬜ 未开始 |
| 4-1 | 统计页（本周/本月 + 图表） | ⬜ 未开始 |
| 5-1 | 个人中心（昵称/邮箱/资料） | ⬜ 未开始 |
| 5-2 | 删除账号 | ⬜ 未开始 |
| 5-3 | 数据隔离验证 | ⬜ 未开始 |
| 6-1 | 移动端适配与状态完善 | ⬜ 未开始 |
| 6-2 | 部署上线 | ⬜ 未开始 |
| 7 | AI 能力 | ⬜ 后续版本 |

---

## 三、已确认的产品决策

1. **任务状态**：三个状态（待完成/已完成/未完成），用户手动切换，不做自动判定。
2. **复盘完成判定**：有文字就算「已复盘」，不单独做开关（MVP 阶段暂未实现徽标）。
3. **保存方式**：复盘文字自动保存（停顿约 0.8 秒）；时间黑洞/任务用「保存按钮」。
4. **邮箱验证**：MVP 阶段关闭（Supabase 后台设置），上线前再开。
5. **删除账号**：MVP 就做（清空数据 + 不可逆提示）；数据导出放后续。
6. **复盘交互（新增）**：复盘改为「可逐条列举」——每条一个输入框 + 删除按钮，底部「+ 添加一条」；两个标题为「今日高光」「明日改进」。保留占位文字和可拉长输入框细节。

---

## 四、技术架构与关键决策

- **框架**：Next.js App Router（无 `src/` 目录，`app/` 在根目录）。
- **认证**：Supabase Auth（邮箱 + 密码），浏览器端 `@supabase/ssr` 客户端。
- **数据隔离**：数据库层 RLS（`user_id = auth.uid()`），不靠前端判断。
- **密钥分层**：`publishable key`（`sb_publishable_...` 格式）放浏览器；`service_role` 只服务端（后续删账号、AI 用）。都在 `.env.local`（gitignored）。
- **业务日期**：用「本地时区的 YYYY-MM-DD 字符串」存储（`date` 类型），避免 UTC 与本地差 8 小时导致日期错乱。相关工具在 `lib/date.ts`。
- **复盘条目存储**：`good_things` / `improvements` 以 JSON 数组字符串存在 `text` 字段（如 `["条目1","条目2"]`），客户端 `serializeItems` / `parseItems` 处理，兼容旧纯文本格式。这样避免了改表迁移。
- **分类/优先级/状态**：数据库存英文代号（`social`/`high`/`completed` 等），中文只在 `lib/constants.ts`（后续）集中维护。
- **登录拦截**：放在 `app/(app)/layout.tsx`（服务端 `getUser()` + `redirect()`）。注意：Next.js 16 的 `proxy.ts` 中间件在当前版本有兼容问题（见「坑」），故未采用。

---

## 五、数据库结构（Supabase）

4 张业务表，均已建好并开启 RLS（见 `supabase/migrations/0001_init.sql`）：

1. **profiles**：`id`(uuid, 引用 auth.users)、`nickname`、`created_at`。新用户注册时由触发器自动创建。
2. **daily_reviews**：`id`、`user_id`、`review_date`(date)、`good_things`(text, JSON数组)、`improvements`(text, JSON数组)、`created_at`、`updated_at`。唯一约束 `(user_id, review_date)`。
3. **time_waste_records**：`id`、`user_id`、`record_date`(date)、`activity_name`、`category`(social/browsing/procrastination/other)、`duration_minutes`、`start_time`、`end_time`、`note`、`created_at`、`updated_at`。
4. **tasks**：`id`、`user_id`、`task_date`(date)、`title`、`description`、`priority`(high/medium/low)、`estimated_duration`、`status`(pending/completed/missed)、`start_time`、`end_time`、`completed_at`、`created_at`、`updated_at`。

- `ai_reports` 表留到 AI 阶段再建。
- 触发器 `on_auth_user_created` → 自动创建 profiles（昵称取注册时的 `nickname` 或邮箱前缀）。
- 已显式授权：`grant all on all tables in schema public to anon, authenticated`。

---

## 六、目录结构（关键部分）

```
app/
  layout.tsx            # 根布局（中文、标题 DailyFlow、viewport）
  page.tsx              # 首页 → redirect /review
  globals.css           # 主题（主色已改为蓝色）
  auth/login/page.tsx   # 登录页
  auth/register/page.tsx# 注册页
  (app)/                # 登录后区域（底部导航 + 登录拦截）
    layout.tsx          # getUser 校验 + redirect /auth/login；export const instant = false
    review/page.tsx     # 每日回顾（客户端：日期状态 + 复盘编辑器）
    plan/page.tsx       # 每日计划（占位）
    stats/page.tsx      # 统计（占位）
    profile/page.tsx    # 个人中心（含退出登录按钮）
components/
  ui/                   # shadcn 组件：button/input/label/card/textarea
  layout/bottom-nav.tsx # 底部导航
  shared/date-switcher.tsx # 日期切换器（← 日期 →）
  auth/                 # login-form / register-form / logout-button
  review/               # review-editor + item-list（逐条列举）
lib/
  supabase/client.ts    # 浏览器端客户端
  supabase/server.ts    # 服务端客户端
  auth.ts               # 认证错误翻译成中文
  date.ts               # 日期工具（todayStr/addDays/formatDisplayDate 等）
  utils.ts              # cn()
supabase/migrations/0001_init.sql  # 建表 + RLS + 触发器 + 授权
```

---

## 七、环境与运行

- **Node.js**：v26.15.0，装在 `C:\Program Files\nodejs`（npm 11.21.3）。
- **环境变量**：`.env.local`（gitignored，含 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`）；模板在 `.env.local.example`（已提交）。
- **启动开发**：`npm run dev`（默认端口 3000）。注意：如果 3000 被旧进程占用，会自动跳到 3001，需清理旧进程。
- **类型检查**：`npx tsc --noEmit`。
- **构建**：`npm run build`（注意：不要在 `npm run dev` 运行时同时跑 build，会互相干扰 `.next` 目录）。
- **Git**：分支 `main`，用户 `dreamer-fei`。

---

## 八、关键坑与注意事项（非常重要，回来必读）

1. **Next.js 16 中间件改名**：`middleware.ts` 已废弃，改名 `proxy.ts`（函数名也要改 `proxy`）。但**当前版本（16.5.1 + Turbopack）的 proxy 编译了却不生效**（manifest 的 `sortedMiddleware` 为空）。→ **解决方案：放弃 proxy，用 `app/(app)/layout.tsx` 里的服务端 `getUser()` + `redirect()` 做登录拦截**。已验证生效。
2. **`Date.now()` 预渲染报错**：客户端组件不要在 SSR 阶段调用 `new Date()` / `Date.now()`（如 `useState(todayStr())`）。→ 把「今天」的计算放到 `useEffect` 里（客户端执行），初始值用空字符串 + 加载占位。
3. **动态路由声明**：`(app)/layout.tsx` 里必须 `export const instant = false`，否则读取 cookies（getUser）会导致构建报「prerender」错误。
4. **Supabase 新项目默认不给表授权**：新建表会报 `permission denied`。→ 已补 `grant all on all tables ... to anon, authenticated`。
5. **Supabase SQL Editor 一次性跑大段 SQL 会报语法错**：→ 拆成小段分别运行（建表 / RLS / 触发器 分段跑）。
6. **邮箱验证**：测试前需在 Supabase 后台 → Authentication → Sign In / Providers → Email 关闭「Confirm email」，否则注册后要验证邮箱才能登录。
7. **Node 是会话中途装的**：如果新开终端找不到 `node`/`npm`，需先完全重启 Claude Code 终端（或在命令前 `export PATH="/c/Program Files/nodejs:$PATH"`）。
8. **密钥格式**：Supabase 用的是新格式 `sb_publishable_...`（不是老的 `eyJ...` 的 anon key），`@supabase/supabase-js@2.120.0` 已支持。
9. **CRLF 警告**：Windows 下 git 会提示 `LF will be replaced by CRLF`，无害，可忽略。

---

## 九、下一步（任务 2-2：时间黑洞记录）

- 功能：时间黑洞的**新增 / 修改 / 删除**。
- 字段：行为名称（必填）、分类（社交娱乐/网络浏览/拖延/其他）、开始/结束时间（选填）、消耗时长（分钟，有起止时间自动算、否则手填）、备注（选填）。
- 按日期保存（`record_date`），复用日期切换器。
- 保存方式：用「保存按钮」（不是自动保存）。

---

## 十、Git 提交历史（当前）

```
a6cec66 复盘改为可逐条列举：支持添加/删除条目，标题改为今日高光/明日改进
83b3b2f 实现每日回顾：日期切换 + 复盘文字自动保存
43f79f7 实现注册、登录、退出功能
3eb9708 搭建 App 外壳：底部导航、四个页面骨架、登录拦截
deafc00 建表脚本补充数据表授权语句
4f93328 接入 Supabase：连接代码、建表 SQL、环境变量模板
c860488 补充 types 目录占位文件
2c35d77 新增技术方案与开发计划文档
bec2cdb 初始化 Next.js 项目骨架（Next.js + TypeScript + Tailwind + shadcn/ui）
1952f29 增加完整产品PRD文档 DailyFlow
351e909 项目想法记录 idea.txt
```
