# DailyFlow 项目进度备份

> 本文件是项目进度的完整快照，用于「意外中断后能直接继续」。
> 最后更新：2026-12-10（阶段 6-1 完成之后）

---

## 一、项目概述

- **产品**：DailyFlow —— 个人成长与时间管理（记录 · 反思 · 规划 · 成长）
- **产品形态**：移动端优先的 Web App，底部四个导航：每日回顾 / 每日计划 / 统计 / 我的
- **核心文档**：`PRD.md`（产品需求）、`技术方案.md`（技术方案与开发计划）
- **技术栈**：Next.js 16.5.1 + React 19 + TypeScript + Tailwind CSS 4 + shadcn/ui + Supabase（数据库 + 认证）+ Recharts（图表）
- **部署目标**：GitHub + EdgeOne Makers（后续阶段）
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
- 阶段 6-1：网络异常状态（加载失败 + 重试）、骨架屏、性能优化（登录拦截本地化）

### 任务清单状态

| 任务 | 内容 | 状态 |
|---|---|---|
| 0-1 | 初始化项目 | ✅ 完成 |
| 0-2 | 接 Supabase + 建表 | ✅ 完成 |
| 1-1 | 底部导航 + 登录拦截 | ✅ 完成 |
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
| 6-2 | 部署上线 | ⏸️ 暂缓（用户要求先不做） |
| 7 | AI 能力 | ⬜ 后续版本 |

---

## 三、已确认的产品决策

1. **任务状态**：三个状态（待完成/已完成/未完成），用户手动点击循环切换，不做自动判定。
2. **复盘完成判定**：有文字就算「已复盘」，页面标题右侧显示徽标。
3. **保存方式**：复盘文字自动保存（停顿约 0.8 秒）；时间黑洞/任务用「保存按钮」。
4. **邮箱验证**：MVP 阶段关闭（Supabase 后台设置），上线前再开。
5. **删除账号**：MVP 就做（清空数据 + 不可逆提示）；数据导出放后续。
6. **复盘交互**：复盘「可逐条列举」——每条一个输入框 + 删除按钮，底部「+ 添加一条」；标题为「今日高光」「明日改进」。
7. **优先级（四象限法）**：重要且紧急（立即处理）/ 重要不紧急（计划执行）/ 不重要但紧急（尽量简化）/ 不重要不紧急（减少投入）。表单显示完整文案，卡片只显示主标签，备注小字浅色。
8. **语言**：中英文双语，语言切换在「我的」页，**默认中文**，选择保存在浏览器 localStorage。

---

## 四、技术架构与关键决策

- **框架**：Next.js App Router（无 `src/` 目录）。
- **认证**：Supabase Auth（邮箱 + 密码），浏览器端 `@supabase/ssr` 客户端。
- **数据隔离**：数据库层 RLS（`user_id = auth.uid()`），不靠前端判断。
- **密钥分层**：`publishable key`（`sb_publishable_...`）放浏览器；`service_role`（`sb_secret_...`）只服务端（删除账号用）。都在 `.env.local`（gitignored）。
- **业务日期**：用「本地时区的 YYYY-MM-DD 字符串」存储（`date` 类型），避免 UTC 差 8 小时。工具在 `lib/date.ts`。
- **复盘条目存储**：`good_things`/`improvements` 以 JSON 数组字符串存 `text` 字段，客户端 `serializeItems`/`parseItems` 处理。
- **登录拦截**：放在 `app/(app)/layout.tsx`（服务端 `getUser()` + `redirect()`）。Next.js 16 的 `proxy.ts` 中间件有兼容问题，未采用。
- **i18n（双语）**：自定义轻量方案——`lib/i18n.ts` 集中放中英文案字典 + `translate()`/`useI18n()`；`LanguageProvider`（客户端 Context）包裹全局；语言存 localStorage（默认中文）。未用 `next-intl`（避免 URL 路由复杂度）。
- **删除账号**：服务端 Server Action（`lib/actions.ts`）+ 管理员客户端（`lib/supabase/admin.ts`，service_role 密钥）。业务数据靠 DB 的 `on delete cascade` 自动清理。
- **图表配色**：用加载的 `dataviz` 技能验证过的调色板（蓝/橙/青 + 灰「其他」）。

---

## 五、数据库结构（Supabase）

4 张业务表，均已建好并开启 RLS（见 `supabase/migrations/`）：

1. **profiles**：`id`(引用 auth.users)、`nickname`、`created_at`。注册时触发器自动创建。
2. **daily_reviews**：`id`、`user_id`、`review_date`、`good_things`(JSON数组)、`improvements`(JSON数组)、`created_at`、`updated_at`。唯一约束 `(user_id, review_date)`。
3. **time_waste_records**：`id`、`user_id`、`record_date`、`activity_name`、`category`(social/browsing/procrastination/other)、`duration_minutes`、`start_time`、`end_time`、`note`、时间戳。
4. **tasks**：`id`、`user_id`、`task_date`、`title`、`description`、`priority`(四象限值)、`estimated_duration`、`status`(pending/completed/missed)、`start_time`、`end_time`、`completed_at`、时间戳。

- **tasks.priority 四象限值**：`important-urgent` / `important-not-urgent` / `not-important-urgent` / `not-important-not-urgent`，默认 `important-not-urgent`。
- 迁移文件：`0001_init.sql`（建表+RLS+触发器+授权）、`0002_task_priority_migration.sql`（优先级改四象限）。
- `ai_reports` 表留到 AI 阶段。

---

## 六、目录结构（关键部分）

```
app/
  layout.tsx            # 根布局（LanguageProvider 包裹）
  page.tsx              # 首页 → redirect /review
  auth/login、register/ # 登录、注册页（客户端，i18n）
  (app)/                # 登录后区域（底部导航 + 登录拦截）
    layout.tsx          # getUser 校验 + redirect；export const instant = false
    review/ plan/ stats/ profile/  # 四个主页面（客户端，i18n）
components/
  ui/                   # shadcn 组件
  layout/bottom-nav.tsx # 底部导航
  shared/date-switcher.tsx # 日期切换器（复用）
  auth/                 # login-form / register-form / logout-button
  review/               # review-editor + item-list + time-waste-{form,section,pie}
  plan/                 # task-form + task-section + task-timeline
  stats/                # waste-trend（每日趋势柱状图）
  providers/language-provider.tsx # 语言 Provider
lib/
  i18n.ts               # 中英文案字典 + translate() + useI18n()
  supabase/client.ts / server.ts / admin.ts  # 三个客户端
  actions.ts            # 服务端动作（删除账号）
  auth.ts               # 认证错误翻译
  date.ts               # 日期工具（含本周/本月起止）
  constants.ts          # 分类/优先级/状态的值 + 配色
  format.ts             # formatDuration
  utils.ts              # cn()
supabase/migrations/    # 0001_init.sql + 0002_task_priority_migration.sql
```

---

## 七、环境与运行

- **Node.js**：v26.15.0，装在 `C:\Program Files\nodejs`（npm 11.21.3）。
- **环境变量**：`.env.local`（gitignored）含 `NEXT_PUBLIC_SUPABASE_URL`、`NEXT_PUBLIC_SUPABASE_ANON_KEY`、`SUPABASE_SERVICE_ROLE_KEY`；模板在 `.env.local.example`。
- **启动开发**：`npm run dev`（端口 3000）。若被占用会跳 3001，需清理旧进程。
- **类型检查**：`npx tsc --noEmit`。
- **构建**：`npm run build`（不要与 `npm run dev` 同时跑）。
- **Git**：分支 `main`，用户 `dreamer-fei`。

---

## 八、关键坑与注意事项（非常重要，回来必读）

1. **Next.js 16 中间件改名**：`middleware.ts` 已废弃改名 `proxy.ts`，但当前版本 proxy 编译了不生效。→ 用 `app/(app)/layout.tsx` 服务端 `getUser()` + `redirect()` 做登录拦截。
2. **`Date.now()` 预渲染报错（非致命）**：客户端组件不要在 SSR 阶段调 `new Date()`/`Date.now()`（如 `useState(todayStr())`）。→ 放 `useEffect` 里。注意：`(app)/layout.tsx` 的 `getUser()` 内部会触发一条无害的 `Date.now()` 日志警告，不影响使用，可忽略。
3. **动态路由声明**：`(app)/layout.tsx` 必须 `export const instant = false`，否则读取 cookies 构建报「prerender」错误。
4. **Supabase 新项目默认不给表授权**：新建表报 `permission denied`。→ 已补 `grant all on all tables ...`。
5. **Supabase SQL Editor 跑大段 SQL 会报语法错**：→ 拆成小段分别运行。
6. **迁移 SQL 顺序**：改 CHECK 约束时必须「先 drop 旧约束 → 再 update 数据 → 最后 add 新约束」，否则 update 被旧约束拦下（曾踩坑导致「新建任务保存不了」）。
7. **邮箱验证**：测试前需在 Supabase 后台关闭「Confirm email」。
8. **Node 是会话中途装的**：新终端找不到 node/npm 时，重启 Claude Code 终端或 `export PATH="/c/Program Files/nodejs:$PATH"`。
9. **密钥格式**：Supabase 用新格式 `sb_publishable_...`（anon）和 `sb_secret_...`（service_role）。
10. **低内存**：系统内存不足时 Claude Code 会自动杀后台 dev server。需要时再重启。
11. **退出/登录跳转**：用 `window.location.href`（整页跳转）而非 `router.push`，否则登录态/按钮状态可能残留（曾踩坑「退出中」不消失）。
12. **CRLF 警告**：Windows 下 git 提示 `LF will be replaced by CRLF`，无害，可忽略。
13. **登录拦截性能**：布局里的登录检查用 `getSession()`（本地读 Cookie、不发网络请求），别用 `getUser()`（每次切换页面都会向 Supabase 发网络请求，导致 1–3 秒卡顿）。数据安全仍由 RLS 保证。

---

## 九、下一步（任务 6-2：部署上线）

- 用户当前要求 6-2 暂缓。
- 部署时：创建 GitHub 仓库、部署 EdgeOne Makers、配置环境变量、绑定独立域名、HTTPS。
- 注意：EdgeOne Makers 对 Next.js 16 + Supabase SSR Cookie 方案的兼容性需在部署阶段验证；如有问题，备选 Vercel。

---

## 十、Git 提交历史（当前）

```
9c0fdae 加载状态改用骨架屏：替换各页面「加载中…」文字，保持移动端风格统一
ea73135 完善网络异常状态：数据加载失败时显示提示 + 重试按钮
50f4944 性能优化：登录拦截改用 getSession 本地读登录态，消除每次切页面的网络请求
e93e8c9 更新进度备份：个人中心、删除账号、数据隔离、中英文双语均完成
e13fe3f 新增中英文双语支持：语言切换（默认中文）+ 全界面文案国际化
42e33b6 实现删除账号：服务端动作 + 管理员客户端 + 删除按钮（含不可逆提示）
31ee722 修复退出登录后按钮状态残留 bug（改用整页跳转重置登录态）
8c2e656 完善个人中心：显示昵称/邮箱/注册时间、修改昵称
8825436 更新进度备份：四个核心模块全部完成
f476978 实现统计数据：本周/本月任务完成率、时间损耗饼图与每日趋势
55a2415 实现时间轴：任务时间安排、按开始时间排序、时间重叠提示
d863b21 实现任务完成率：进度条 + 完成数量/完成率
a4cf0d7 修复优先级迁移脚本顺序 bug；优先级选择器改为卡片式（备注小字浅色）
efd1dce 优先级改为四象限法（重要/紧急），表单显示备注、卡片只显示主标签
8fb122d 实现每日计划：任务新增、编辑、删除、三态状态切换
e3e66bd 历史回顾：新增复盘完成状态徽标（已复盘/未复盘）
a3d9291 实现时间黑洞当天饼图：分类占比 + 总计 + 图例
6b0074a 更新进度备份：标记任务 2-2 完成
49adbe6 实现时间黑洞记录：新增、编辑、删除、当日合计
53e9886 新增项目进度备份文档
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
