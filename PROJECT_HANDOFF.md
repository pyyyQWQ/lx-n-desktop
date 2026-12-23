# PROJECT_HANDOFF —— LX-N 网易云音乐桌面版 · 接手手册 v2

> 更新 2026-12-23 | 版本 1.4.1（已发布） | 唯一现行入口：新 AI / 新对话 / 新 agent 先完整读本文再工作；历史细节查 `doc/HANDOFF_ARCHIVE-20261223.md`，其中版本、路径、状态以本文为准。本文不含任何 Cookie / Token / 密码。

## 0. 铁律（最高优先级，违反即停）

1. **我的一切命令都先告诉我你准备做什么，我批准后再动。**（用户原话，2026-12-23 定。任何修改、删除、提交、推送、发版或有副作用的操作，先说明计划等明确批准；只读排查可直接做。）
2. 中文回复；技术名词、代码、命令、日志保留原文。出错直接说错在哪、怎么改，不长篇道歉。
3. 禁止 `git reset --hard`、`git clean`、强制切分支；改动要可回滚，大改前说明影响范围。
4. 未经明确授权不得 commit / push / 创建 GitHub Release / 上传产物；用户说「先别发布」就立刻停。
5. 用户说「不要 X」就真的不要，不自作主张加回来，不塞多余功能。
6. 文档、日志、代码、测试输出不得出现真实 Cookie / Token / 密码。
7. 说「已验证」前必须真的跑过；明确区分「已实测」「仅代码检查」「未验证」。
8. 磁盘纪律：临时与缓存放 `E:\dsh\cache`（临时 `E:\dsh\cache\tmp`），下载与安装包放 `E:\dsh\downloads`，禁止写 C 盘临时文件。
9. 需求有歧义、有多种方案、涉及主进程 / 数据结构 / UI 位置时，停下来提问并给编号选项（A/B/C），一次问完关键问题，写清代价与推荐理由。
10. **每轮改动后必须更新本交接 md**：在 §10 追加本轮记录，并同步修正受影响的当前状态、文件地图、踩坑表与待办，使下一个接手的 AI 只读这一份就能继续。（2026-12-23 新增）

## 1. 十分钟接手指南

1. 读完本文；看 `git status`、`git log -5 --oneline`、`package.json`，核对 §4 现状。
2. 跑测试基线（§5），期望 15 套件 / 498 断言全部通过、0 失败。
3. 当前是「v1.4.1 已于 2026-12-23 发布到 GitHub Releases，本地安装包已清理」；后续改动仍须先获批，不要擅自 commit / push / 发 Release / 删文件。
4. 接需求先只读调研 → 给方案（能编号就编号）→ 等批准 → 再动手。
5. 改前读相关源码与测试，能复用已验证实现就复用；功能语义可对照线上手机版仓库（本地已无副本）。
6. 改完重跑 `tests/run.mjs`；界面 / 接口 / 打包还要实测，不能只看代码。
7. 收尾按铁律 10 更新本文；不 commit、不 push，除非用户明确同意。
8. 探针、日志、临时脚本只写 `E:\dsh\cache\tmp`，绝不进仓库；误产物要清理。
9. 发版照 §8；打包异常先查 §7。

## 2. 协作方式（用户偏好）

- 用户喜欢被提问，尤其是带编号的选项（「我喜欢被问问题，特别是你之前那种 abcd 选项」）。格式：先一句话复述理解 → A/B/C/D 各写做法、影响、代价 → 明确推荐与理由 → 等确认再执行。
- 反例：过度简化；猜方向做完再说；丢大段分析却不给决策点；用户说「不要」后还解释为什么该做。
- 用户指出方向错误（「口误」「恰恰相反」）立刻改，不辩解；出错直说。
- 先读源码再动手，优先复用仓库已验证实现；UI 不必照搬手机版，但内容、字段、行为语义要对齐。
- 验证要实测（真实接口、Electron / CDP、GUI、跑测试）；提交按功能拆分，不把无关改动塞进一个 commit。
- 用户会实际安装使用并反馈（如其发现界面仍显示 1.4.0）；发版必须核对界面内联版本，不只看 exe 元数据。
- 在 DSH 会话里文件工作走 `ops_*` API，终端只用于跑命令与测试；汇报给结论、实测证据与可执行建议。

## 3. 项目概览与版本大事记

### 3.1 项目是什么

- LX-N 网易云音乐桌面版（package `lx-netease-music-desktop`，appId `com.lxnetease.music.desktop`，author / copyright `pyyyQWQ`）：基于开源 LX Music 桌面版源码的**独立构建**（Apache-2.0），不是网易官方客户端；以网易云登录、歌单、每日推荐、多音质、WebDAV 歌单同步等改良为主。
- 技术栈：Electron 42.11.6 + electron-builder ^26.15.7 + Vue 3 + TypeScript（音乐 SDK / 工具多为 JS）+ webpack；Windows x64 的 Setup 安装版与 portable 便携版；主版本线 1.x（上游原版为 2.x）。
- 仓库来源（只向本项目仓库 commit / push）：上游桌面版 `https://github.com/lyswhut/lx-music-desktop`（Apache-2.0，版权归 lyswhut 及贡献者，仅作出处说明）；手机改良版 `https://github.com/souvenp/lx-netease-music-mobile`（登录 / 歌单 / 音质标识 / 心形喜欢 / WebDAV 的参照实现，本地副本已不存在，看线上仓库）；本项目 `https://github.com/pyyyQWQ/lx-n-desktop`（origin，工作分支 `baseline-v1.0`）。
- 本质风险：网易云 SDK 调的是逆向私有 Web API，无版本承诺；服务端 / CDN 一改就失效（§7.1）。

### 3.2 功能版图

- 音源与搜索：酷我 kw、酷狗 kg、QQ tx、网易云 wy、咪咕 mg、虾米 xm（bd 已注释）；搜索、歌手 / 专辑 / 排行榜、热门搜索。
- 网易云账号：手动 Cookie + 网页登录（独立临时会话窗）；用户歌单、喜欢的歌曲 id、昵称头像；列表心形一键喜欢；code=301 登录过期复位。
- 播放与音质：播放模式、速率、输出设备、定时停止、桌面歌词；多音质选择与自动回退、高音质下载、音质标识归一化、音质探测与降级判断。
- 列表与同步：我的列表、内联过滤、滚动位置恢复、每日推荐自动存歌单（保留 3 天）；WebDAV 仅同步歌单（手动 + 自动 + 变更触发）；原有局域网 / 公网同步模块保留。
- 界面：浅 / 深主题与自定义主题、全局动态背景、自定义背景、不透明度统一解析、播放栏跟随背景；i18n（zh-cn / zh-tw 等）、托盘、全局快捷键、开放 API 等原有能力。

### 3.3 版本大事记

| 版本 | 日期 | 内容 |
|---|---|---|
| v1.0.0 | 2026-10-22 | 首个 Windows 正式构建，基于 LX Music 桌面版独立构建，已含网易云登录等。 |
| v1.1.0 | 2026-10-24 | 每日推荐、独立版更新源、WebDAV 歌单同步、图标替换与品牌治理。 |
| v1.2.0 | 2026-10-28 | 实机修复与开发版数据目录隔离；多音质选择、音质自动回退、下载高音质，对齐手机版音质标识。 |
| v1.3.0 | 2026-11-10 | 心形一键喜欢、每日推荐自动存歌单、列表变更自动同步；修封面右键定位、每日推荐重复创建。 |
| v1.3.1 | 2026-11-12 | 只加「我的列表」内联过滤（先包含分组优先，再字符按序模糊匹配按相似度排序）。 |
| v1.3.2 / v1.3.3 | 2026-11-13 | 只修 WebDAV 同步缺陷 / 调整自动同步行为。 |
| v1.4.0 | 2026-11-18 | 补齐真实音质体系；背景设置整合到一处（动态 / 自定义 / 不透明度 / 播放栏与详情页）。 |
| v1.4.1 | 2026-12-23（已发布） | 修：网易云收藏歌单打不开、网页登录抓不到 Cookie、搜歌报错、歌曲详情截断、exe 与界面版本号不一致、不开代理检查更新显示未知（多入口回退 + 友好提示）。 |

各版详情见 `RELEASE_NOTES-v1.0.0.md` ~ `RELEASE_NOTES-v1.4.1.md`。

### 3.4 被用户否决的功能（不得加回）

- 背景视频；独立「任务栏歌词」功能（曾 12 个提交，用户：「桌面歌词拖到任务栏不就行了吗」）；桌面歌词「一键吸附任务栏」。
- 已全量回退、不保留半成品；备份仅在 git tag `backup-taskbar-lyric` 与 `stash@{0}`（`taskbar-lyric-wip`），不要主动恢复或再提议。

## 4. 当前状态（2026-12-23）

### 4.1 Git 与工作区

- 路径 `E:\dsh\workspace\LX-N-Desktop-NEW`；分支 `baseline-v1.0`；v1.4.1 发布提交 `462b08d`（已推送）；其后 HEAD 以 `git log -1` 为准（仅本手册发布记录更新，见 §10.6）；origin `https://github.com/pyyyQWQ/lx-n-desktop.git`。
- tag：`v1.0.0`、`v1.1.0`、`v1.2.0`、`v1.3.0`、`v1.3.1`、`v1.3.2`、`v1.3.3`、`v1.4.0`、`v1.4.1`、`backup-taskbar-lyric`；`v1.4.1` 是 annotated tag（对象 `abf6ab87a20f3aa00457b4643ea4a469521f8945` → `462b08d`）；`stash@{0}` = `taskbar-lyric-wip`；git 有 LF→CRLF 提示。
- **1.4.1 的修复、测试、清单与文档已全部提交并推送，无未提交源码改动。** 分组提交：`e44f9fa`（网易修复，11 文件）、`eefb0e3`（更新检查 + 清单 + 冒烟，10 文件）、`86799ef`（发布说明 / README，2 文件）、`d5f5ac4`（交接 v2 / 归档，2 文件）、`cf0e7c0`（清理，27 文件纯删除）；随后合并 origin/main 得 `462b08d`。发布后本轮仅再次更新 `PROJECT_HANDOFF.md`（§10.5）。
- 原新增（??）文件已全部入库：`RELEASE_NOTES-v1.4.1.md`、`doc/HANDOFF_ARCHIVE-20261223.md`、`src/common/utils/updateVersion.ts`、`src/renderer/utils/musicSdk/wy/utils/playlist.js`、`tests/wyPlaylist.test.mjs`、`tests/updateOnline.smoke.mjs`。
- 已删除（D）并随清理提交 `cf0e7c0` 入库：根目录 `PACK-PREP-CHECKLIST.md`、`RELEASE_CHECKLIST_1.1.0.md`、`RELEASE_NOTES-TEMPLATE-NEXT.md`；`doc/CODEX_UPLOAD_PROMPT.md`、`doc/CODEX_UPLOAD_PROMPT-v1.3.0.md`、`doc/images/{app,icon}.png`；`tests/` 下 19 个一次性 CDP 探针与 `cdpClient.cjs`。现均不在磁盘，不要当现存文件引用。

### 4.2 测试与构建校验

- 直跑 `tests/run.mjs`：**15 套件 / 498 断言全通过、0 失败**（2026-12-23 在最终发布提交 `462b08d` 的树实测；updateFeed 由 28 增至 44）。
- 新 `dist/renderer.js`：内联 `1.4.1` 出现 1 次、`1.4.0` 为 0 次，含 `api.github.com/repos` 与 `github_release`；不含旧 `/api/search/song/list/page`，`cloudsearch/pc` 2 处、`weapi/v3/playlist/detail` 2 处、`linux/forward` 0 处。重建后须重新 grep 验证，不要照抄本条。
- 更新检查冒烟（2026-12-23 发布后实测）：`tests/updateOnline.smoke.mjs --expect 1.4.1 --timeout 8000` 退出 0；`--local-only` 预检 package/manifest/bundle 均 1.4.1、desc 574 字符、history 8 条（1.4.0 → 1.0.0）合法降序。联网：#1 github_release HTTP 200 / 515ms → 1.4.1（desc 20 字符、history 0），#2 direct 126ms ECONNRESET（本机该窗口裸连 raw 失败，应用继续回退），#3 github_tags HTTP 200 / 450ms → 1.4.1；共 2/3 入口可信，首个可信入口 1.4.1。另经 GitHub contents API 读取远端 main 的 `publish/version.json`：version 1.4.1、desc 574、history 8、无 2.12.6。

### 4.3 1.4.1 安装包（已发布到 GitHub Release；本地安装包已清理）

- 正式资产在 GitHub Release v1.4.1：https://github.com/pyyyQWQ/lx-n-desktop/releases/tag/v1.4.1 （Setup、portable、SHA256SUMS.txt 三个资产）。发布前 `E:/dsh/downloads/LX-N-v1.4.1/` 的 `sha256sum -c` 通过；上传后 GitHub API 返回的 size / digest 逐个与本地一致。发布后已按用户指示删除本地两个 exe，仅保留该目录下 `SHA256SUMS.txt` 与 `RELEASE_NOTES-v1.4.1.md` 两份小文本；`build/` 中可删安装产物也已清理（仅剩一处锁住的解包残留，见 §4.4）。

| 文件 | 字节 | SHA256 |
|---|---|---|
| `lx-netease-music-desktop-v1.4.1-x64-Setup.exe` | 122284596 | `c0f3a516aee63475426f04fbf9bdc118fa3a22bb69d80bae5572306e63b984c8` |
| `lx-netease-music-desktop-v1.4.1-x64-portable.exe` | 110590672 | `8a26e1fe71bbb1b851d44beb71f0890d54df5955b7b0670e77c30e4a4a9fbf24` |

- exe 元数据：FileVersion / ProductVersion `1.4.1`，CompanyName `pyyyQWQ`，LegalCopyright `Copyright © 2026 pyyyQWQ`；asar 内根 `package.json` 也是 1.4.1。用户实际安装目录 `E:\Music\LX-N\lx-netease-music-desktop`。
- **GitHub Release v1.4.1 已发布（2026-12-23）**：release id `494059597`，tag `v1.4.1`，name `LX-N 网易云音乐桌面版 v1.4.1`，draft=false、prerelease=false，published_at `2026-12-23T05:31:45Z`（北京时间 13:31:45）。annotated tag 对象 `abf6ab87a20f3aa00457b4643ea4a469521f8945` 指向 `462b08d`。用户 m01582「发布吧」明确批准发布，覆盖此前暂停；用户更早要求「发完本地就不留安装包了，可以删了」，本地清理已执行。

### 4.4 已实测 / 未验证 / 遗留

- 已实测：网易云真实接口（§7.1）；Electron 中登录页可渲染、临时 session 写 MUSIC_U 后可读、过滤保留；用户 m00863 确认「我看了，已经修好了」；498 断言；新包版本元数据、界面内联版本、哈希；无代理时 `api.github.com` 8/8 可达（当时窗口）；2026-12-23 发布后线上 latest=1.4.1、联网冒烟退出 0、远端 main / baseline-v1.0 / tag 提交与三资产 digest 均通过只读核验。
- 未验证：用新 Setup 实机覆盖安装并启动（NSIS `/S` 静默演练 exit=2、目录为空，原因未定位，试过引号、`MSYS_NO_PATHCONV=1`、`MSYS2_ARG_CONV_EXCL='*'`）；应用设置页不开代理点「检查更新」的 GUI 实跑（只做源探测 + 断言 + bundle 校验）；登录成功后的应用内完整闭环仅由用户实际使用确认，无自动化 E2E。
- 当前无 electron / dev 进程；v1.4.1 发布完成，本地两个 exe 已删除。`build/` 清理后仅剩 `win-unpacked/resources/app.asar`，`rm` 两次均报 `Device or resource busy`（未强杀占用进程）；这是解包构建残留，不是安装包，后续解除占用后可再清理。

## 5. 环境与命令速查

| 项 | 值 |
|---|---|
| node | `E:\dsh-home\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe`（v24.21.0，不在 PATH） |
| pnpm | `E:\dsh-home\dsh-runtimes\dsh-primary-runtime\dependencies\pnpm\bin\pnpm.mjs` |
| bash | `C:/Program Files/Git/bin/bash.exe -lc`（默认 shell 是 cmd，无 grep/head/ls） |
| 临时 / 下载 | `E:\dsh\cache\tmp` / `E:\dsh\downloads` |
| 正式 / 开发数据 | `%APPDATA%\lx-netease-music-desktop\LxDatas` / `%APPDATA%\lx-netease-music-desktop-dev\LxDatas` |
| 便携数据 | `<exe 目录>\userData\LxDatas`（或 exe 同级 `portable\userData\LxDatas`） |

```bash
export PATH="/e/dsh-home/dsh-runtimes/dsh-primary-runtime/dependencies/node/bin:$PATH"
# 测试（绕过 pnpm 供应链校验）
node --no-warnings --experimental-strip-types --experimental-loader=./tests/ts-resolve-loader.mjs tests/run.mjs
# 更新检查冒烟（pnpm 可用时 pnpm smoke:update --local-only；直跑如下）
node --no-warnings --experimental-strip-types --experimental-loader=./tests/ts-resolve-loader.mjs tests/updateOnline.smoke.mjs --local-only
# 发布后联网冒烟（去掉 --local-only；可选 --expect 1.4.1 / --timeout 8000）
node --no-warnings --experimental-strip-types --experimental-loader=./tests/ts-resolve-loader.mjs tests/updateOnline.smoke.mjs
# 构建（四目标，会清空 dist/ 与 build/）
node build-config/pack.js
# 打包（先按 §8 设镜像并按 §7.3 处理输出目录）
export ELECTRON_BUILDER_BINARIES_MIRROR=https://registry.npmmirror.com/-/binary/electron-builder-binaries/
export ELECTRON_MIRROR=https://registry.npmmirror.com/-/binary/electron/
node build-config/build-pack.js target=win arch=x64 type=setup
node build-config/build-pack.js target=win arch=x64 type=portable
```

- `pnpm test` 会触发 `registry.npmmirror.com` 供应链校验 `ECONNREFUSED`；用上面的 node 直跑。
- 开发版：`启动开发版.bat` 先清除 `ELECTRON_RUN_AS_NODE`（否则 Electron 变纯 Node、窗口不弹）；端口 9080 / 9081 / 5858 被占先清残留；等效脚本 `cross-env NODE_OPTIONS=--max-http-header-size=200000 node build-config/runner-dev.js`。
- 构建与 dev 并行会让 renderer 卡 Terser 近 20 分钟，构建前先停 dev。`node_modules` 软链断裂用 `pnpm install --config.confirmModulesPurge=false` 重建。
- 系统代理曾指向失效的 `127.0.0.1:33210`，打包前确认；GitHub 超时用 npmmirror 环境变量。electron-builder 缓存 `C:/Users/PY/AppData/Local/electron-builder/Cache` 已有 7zip / nsis-3.0.4.1 / nsis-resources / winCodeSign。

## 6. 代码地图与架构

### 6.1 目录结构

```text
build/ build-config/ dist/ doc/ licenses/ node_modules/ publish/ resources/ src/ tests/
src/common/    config.ts defaultSetting.ts ipcNames.ts mainIpc.ts rendererIpc.ts theme/ types/ utils/
src/lang/      zh-cn.json zh-tw.json 等 + i18n 实现
src/main/      app.ts 入口；modules/ utils/{index.ts,store.ts} event/ worker/
src/renderer/  core/ event/ plugins/ store/ views/ components/ utils/ worker/ assets/
src/renderer-lyric/  桌面歌词独立 renderer 窗口；src/static/ 图标、图片、托盘等资源
build-config/  pack.js build-pack.js runner-dev.js build-before-pack.js build-after-pack.js postinstall.js 与各 webpack 配置
tests/         15 个 *.test.mjs + run.mjs + ts-resolve-loader.mjs + 4 个 *.check.cjs + webdavE2E.check.mjs
publish/       上游 npm run publish 腾讯 COS 工具链（本项目不用），内含 version.json 见 §6.7
doc/           仅 HANDOFF_ARCHIVE-20261223.md
```

`common/utils/` 重点新增：`neteaseCookie.ts`、`neteaseDomain.ts`、`updateVersion.ts`、`wyDailyRec.ts`、`dailyRecAutoSave.ts`、`listFilter.ts`、`tempListMeta.ts`、`webdavSync.ts`、`backgroundOpacity.ts`、`quality.ts`、`qualityProbe.ts`；原有 `qualityLabelBySource.ts`、`migrateSetting.ts`、`lyric-font-player/`、`effects/`、`pinyin/`、`download/` 等保留。

### 6.2 主进程、IPC、设置持久化

- `src/main/app.ts`：`setUserDataPath()` 决定独立目录（正式 `lx-netease-music-desktop`；开发强制 `-dev`；存在便携目录或 `PORTABLE_EXECUTABLE_DIR` 时用便携目录；`global.lxDataPath = <userData>/LxDatas`）；另有 `initGlobalData`、`initSingleInstanceHandle`、`applyElectronEnvParams`、`registerDeeplink`（协议 `lx-netease-music`）、`listenerAppEvent`、`initAppSetting`（`global.lx.appSetting = (await initSetting()).setting`）、`quitApp`。
- `src/main/modules/index.ts` 注册顺序（`isRegistered` 防重复）：`registerUserApi` → `registerCommonRenderers` → `registerWinMain` → `registerHotKey` → `registerTray` → `registerAppMenu` → `registerWinLyric` → `registerNeteaseLogin`。模块：winMain（窗口、`autoUpdate.ts`、rendererEvent）、winLyric、neteaseLogin、hotKey、tray、appMenu、commonRenderers、openApi、sync、userApi。
- 主窗 `src/main/modules/winMain/main.ts`：`createWindow()` 先关旧窗 → `getWindowSizeInfo(appSetting['common.windowSizeId'])` → `session.fromPartition('persist:win-main')` + 设代理 → 无边框、透明（非 `dt`）、不可缩放、`show:false`；webPreferences `nodeIntegration:true`、`contextIsolation:false`、`sandbox:false`、`webgl:false`、`enableWebSQL:false`；dev 载 `http://localhost:9080`，prod 载 `dist/index.html`（带 os/osver/dt/dark/theme 参数）；关闭时若开托盘且非跳过退出则隐藏到托盘。桌面歌词由 winLyric 单独建 renderer-lyric 窗。
- 设置：`src/common/defaultSetting.ts` 定义全部默认键（扁平字符串键如 `common.wy_cookie`、`player.playQuality`、`desktopLyric.enable`、`list.isAutoSaveDailyRec:false`、`player.soundEffect.*`，带 `version:'2.1.0'`）。主进程 `src/main/utils/index.ts`：`mergeSetting(origin,target)` 只合并原始值（string/number/boolean/null）且只认已有键，所以**设置键必须扁平**；`updateSetting(setting,isInit)` 用 `getStore(STORE_NAMES.APP_SETTINGS)` 后 `override({version,setting})` 落盘，初始化走 `migrateSetting`；`initSetting()` 读 store，缺省从旧 `config.json` 迁移并 `migrateUserApi / migrateDataJson`。`src/main/utils/store.ts` 封装 electron-store（`getStore(name,...)`）。
- Renderer `src/renderer/store/setting.ts`：`appSetting = window.lxData.appSetting = reactive({...defaultSetting})`；`mergeSetting` 逐键赋值；`updateSetting` **先同步 `mergeSetting(setting)` 再异步 `saveSetting(setting)`**（1.4.1 修复：校验刚通过后的请求立刻读到新 Cookie），失败 `console.error('保存设置失败:',...)`。`renderer/store/index.ts` import `pkg` 并 `process.versions.app = pkg.version`（内联风险 §7.2），另有 apiSource、proxy、sync、openAPI。`renderer/core/useApp/` 拆启动逻辑：useDataInit、usePlayer、useSettingSync、useSync、useUpdate、useOpenAPI、useInitUserApi、useEventListener、useHandleEnvParams、useDeeplink、listAutoUpdate 等。
- IPC：`src/common/mainIpc.ts`（mainOn / mainOnce / mainOff / mainOffAll / mainHandle / mainHandleOnce / mainHandleRemove / mainSend）；`src/common/rendererIpc.ts`（rendererSend / SendSync / Invoke / On / Once / Off / OffAll）；通道集中 `src/common/ipcNames.ts`：`CMMON_EVENT_NAME`、`PLAYER_EVENT_NAME`、`DISLIKE_EVENT_NAME`、`WIN_MAIN_RENDERER_EVENT_NAME`、`WIN_LYRIC_RENDERER_EVENT_NAME`、`HOTKEY_RENDERER_EVENT_NAME`、`NETEASE_LOGIN_EVENT_NAME`。`renderer/utils/ipc.ts` 封装调用。

### 6.3 网易云链路（登录、Cookie、请求、SDK）

- 主进程登录窗 `src/main/modules/neteaseLogin/main.ts`：`LOGIN_URL='https://music.163.com/login'`、`LOGIN_COOKIE_URL='https://music.163.com/'`、`LOGIN_PARTITION='temp:netease-login'`（与主窗 `persist:win-main` 隔离）。`openLoginWindow()`：`windowGeneration++` → 断旧引用并 destroy 旧窗 → `await clearLoginSession()` → generation 变了返回 false → 用该 partition 建 460x640 `useContentSize`、`show:false` 窗（`nodeIntegration:false`、`contextIsolation:true`、`sandbox:true`、`webSecurity:true`、`enableWebSQL:false`、`spellcheck:false`）→ `setWindowOpenHandler(() => ({action:'deny'}))` → `will-navigate` 仅放行 `isNeteaseMusicUrl(url)` → `closed` 仅当 `loginWin === win` 才清引用、`windowGeneration++`、`void clearLoginSession()` → `ready-to-show` 才 show → `loadURL(LOGIN_URL)`。`closeLoginWindow()`：generation++、清引用、destroy、`await clearLoginSession()`。`getLoginCookies()`：`ses.cookies.get({url: LOGIN_COOKIE_URL})` 取能发给 music.163.com 的 Cookie（含 host-only 与 `.163.com` / `.music.163.com` 域），再 `filterNeteaseCookies` + `buildCookieString`，异常返回空串。
- **会话串行化（关键修复）**：模块内 `sessionQueue` + `enqueueSessionTask(task)` 把同一临时 session 的 `cookies.get` 与 `clearStorageData / clearCache` 按调用顺序串行；旧窗 `closed` 判断 `loginWin !== win` 防误清新窗会话。新增登录窗读写必须走该队列。
- `src/main/modules/neteaseLogin/index.ts`：`mainHandle` 注册 `NETEASE_LOGIN_EVENT_NAME.open / close / get_cookie`；open 返回 `{opened}`，close 返回 `{closed:true}`；`get_cookie` 若 `!isLoginWindowOpen()` 返回 `{cookie:'',isLogined:false}`（**窗口关了就读不到**），否则取 Cookie 并 `isLoginedByCookie(cookie)`。
- Cookie 工具 `src/common/utils/neteaseCookie.ts`：`buildCookieString` 只留 name/value 非空并 `; ` 拼接；`filterNeteaseCookies` 把 domain 去前导 `.` 转小写后只保留 `music.163.com` 或 `163.com`（根域本身），排除 `dun.163.com` 等其他子域与伪造后缀；`isLoginedByCookie` 按 `;` 拆项，key 恰为 `MUSIC_U` 且值非空。`neteaseDomain.ts`：`isNeteaseMusicUrl` 只认 http(s) 且 `new URL().hostname` 精确等于 `music.163.com` 或严格子域；`shouldInjectWyCookie` 还要求 https。
- Renderer 登录：`utils/neteaseLogin.ts` 调 IPC；`core/wyWebLogin.ts` `startWebLogin()`：检查 `isWyVerifying / checking` → 开窗 → 最长 2 分钟、每 1.5s（100ms 切片，可取消）`get_cookie` → `isLogined && cookie` 才 break → `await verifyAndLogin(cookie)` → `await closeNeteaseLoginWindow()` → `{success:true}`；超时 `not-logged-in`，取消 `cancelled`，异常返回 message；`cancelWebLogin()` 置 stop。`core/wyLogin.ts`：`initWyLoginStatus()` 看 `appSetting['common.wy_cookie']`；`verifyAndLogin(cookie)` 空参抛错、验证中抛「正在验证中」→ `setWyVerifying` → `wyUserApi.getUid(cookie)` → Cookie 不同才 `updateSetting({'common.wy_cookie':cookie})` → `setWyLoggedIn(uid)`、`setWyUserInfo({nickname,avatarUrl})`、后台 `loadWyUserData(cookie,uid)`；失败 message 含「过期 / 无效」则 `setWyLoginExpired()` 并清空持久化，否则（网络类）仅 `setWyNotLogin()` 保留持久化后 rethrow。`loadWyUserData` 用 `Promise.allSettled([getLikedSongIds..., getUserPlaylists...])`，完成时仅 Cookie 仍是当前值才 `setWyUserDataLoaded(true)`。`onWyLoginExpired()` 复位并清空 Cookie，由 `initWyLoginExpiredListener()` 监听 `window.app_event.on('wyLoginExpired')`；状态 action 在 `store/user/`；`SettingBasic.vue` 的 `handleWebLogin` 控制 `wyWebLoginRunning`。
- 请求层 `src/renderer/utils/request.js`（needle）：`getRequestAgent` 支持 `proxy.enable/host` 与 `proxy.envProxy`（tunnel `httpsOverHttp / httpOverHttp`）；`fetchData` 对 `shouldInjectWyCookie(url)` 且未显式给 headers.cookie 的请求注入 `appSetting['common.wy_cookie']`；响应 `body.code === 301 && isNeteaseMusicUrl(url)` 时置空 body、`window.app_event?.wyLoginExpired()` 并抛「网易云登录状态已过期」。`httpFetch(url,options)` 返回 `{promise,cancelHttp,isCancelled}`；默认 UA `Chrome/69.0.3497.100`。
- 网易云 SDK `renderer/utils/musicSdk/wy/`：`index.js` 汇总 songList / musicSearch / musicDetail / musicInfo / lyric / comment / leaderboard / singer / dailyRec / hotSearch / qualityDetail / user / utils/crypto.js。`crypto.js` 导出 weapi（AES-CBC+RSA encSecKey）、linuxapi（AES-128-ECB）、eapi；**活跃代码已不用 linuxapi**（lyric.js 仅注释提及），别再用 `/api/linux/forward`。

| 能力 | 位置与现状（2026-12-23 实测） |
|---|---|
| 登录 / 用户 | `wy/user.js`：`getUid`（weapi `nuser/account/get`，重试 3×200ms）、`getLikedSongIds`（`song/like/get`）、`getUserPlaylists`（`user/playlist` limit 1000 includeVideo；code!==200 抛「获取用户歌单失败」重试 4 次）、`likeSong / followSinger / subAlbum / subPlaylist`、`getCurrentCookie`；`neteaseHeaders(cookie,UA,referer)`。 |
| 收藏 / 用户歌单详情 | `wy/songList.js` `getListDetail(id,page)` 已用 weapi `v3/playlist/detail`（实测 200）；服务端只回前 10 首 tracks/privileges，用新增 `wy/utils/playlist.js` 每批 100 调 `song/detail` 补全。入口 `views/wy/Playlist/index.vue` → `/songList/detail?source=wy&id=...&fromName=WyPlaylist`。 |
| 搜索 | `wy/musicSearch.js` 改 weapi `cloudsearch/pc`（旧 `/api/search/song/list/page` 已失效，实测 400）；`songList.getListId / getTag` 用 `playlist/list`、`playlist/catalogue`；`utils/playlist.js` 修 `getHotTag` 重试误调普通标签接口的 typo。 |
| 歌曲详情 | `wy/musicDetail.js getList(ids)`：weapi `v3/song/detail`，每批 100（曾一次约 300 首被静默截断）；`filterList({songs,privileges})`。 |
| 歌词 | `wy/lyric.js`：eapi `https://interface3.music.163.com/eapi/song/lyric/v1`；歌曲本身可能无歌词（如 509781655），不是接口故障。 |
| 评论 / 音质 | `wy/comment.js` weapi `comment/resource/comments/get` 等；`wy/qualityDetail.js` `getMusicQualityInfo(id)` / `getBatchMusicQualityInfo(idList)`（实测 `/api/song/music/detail/get?songId=509781655` 200）。 |
| 其他 | `dailyRec.js`（`getList(cookie,retryNum)`、`getRecPlaylists`）、`leaderboard.js`、`singer.js`、`hotSearch.js`、`musicInfo.js`。 |

- 以上均为逆向接口，修复只保证当前可用；复发时先真实请求复现探测，再改 SDK。

### 6.4 音乐 SDK、播放与音质

- `src/renderer/utils/musicSdk/index.js`：注册源 `kw / kg / tx / wy / mg / xm`（`bd` 注释掉），导出各源与 `init()`、`supportQuality`、`searchMusic({name,singer,source,limit})`、`findMusic(...)` 等；`wy/index.js` 提供 `getMusicUrl(songInfo,type)`、`getMusicQualityInfo(songInfo)`、`getLyric`、`getPic`、`getMusicDetailPageUrl` 及 songList / musicSearch 等。
- 取资源：`core/music/index.ts` 的 `getMusicUrl / getPicPath / getLyricInfo` 按 `musicInfo.source` 分派 `online.ts / local.ts / download.ts`。在线核心 `core/music/utils.ts`：`TRY_QUALITYS_LIST = ['master','atmos_plus','atmos','hires','flac','320k']`、`QUALITY_RANK = ['master','atmos_plus','atmos','hires','flac','320k','128k']`，`getPreferredQuality / getPlayQuality / resolvePlayQuality / fillFullQuality / handleGetOnlineMusicUrl / getOnlineOtherSourceMusicUrl` 负责选音质、降级回退与换源；封面 `handleGetOnlinePicUrl`、歌词 `handleGetOnlineLyricInfo` 同样可换源。
- 播放控制 `core/player/action.ts`：`setMusicUrl`、`playListById / playList`、`getNextPlayMusicInfo`、`playNext / playPrev`、`play / pause / stop / togglePlay`、`collectMusic / uncollectMusic / dislikeMusic`；`player/index.ts` 驱动播放器实例，`timeoutStop.ts` 定时停止，`store/player` 存播放状态。
- 音质公共层 `common/utils/quality.ts`：`QualityKey`（128k/192k/320k/flac/hires/atmos/atmos_plus/master/ape/wav）、`QUALITY_LABELS / QUALITY_I18N_KEYS / QUALITY_ALIAS`、`isKnownQuality / normalizeQuality / getQualityLabel / isLosslessQuality / pickBestQuality(qualitys,priority)`；`qualityLabelBySource.ts` 处理平台显示差异。探测：`common/utils/qualityProbe.ts`（`PROBE_ALL_SOURCES=['wy','tx','kg','kw','mg']`、`PROBE_ALL_QUALITIES`、`qualityOrder / sortQualitiesDesc / buildProbePlan / judgeProbe / isHlsUrl / summarizePlatform / summarizeProbe / makeEntry / format*`），`renderer/core/qualityProbe.ts`（`resolveSample / probeOneQuality / runProbe`），界面 `SettingQualityProbe.vue`。
- 历史：v1.2.0 多音质 / 自动回退 / 下载高音质并与手机版对齐；v1.4.0 补齐真实音质体系。改音质逻辑同时跑 `quality / qualityDescent / qualityProbe` 三套件。

### 6.5 歌单、列表、每日推荐与持久化

- 歌单详情：`renderer/store/songList/action.ts`（`getListDetail` 调 `musicSdk[source].songList.getListDetail(id,page)`；`getAndSetListDetail` 失败时 `listDetailInfo.noItemLabel='加载失败'`；另有 `addSongListDetail / playSongListDetail`）→ `views/songList/Detail/useList.ts` `getListData` 调 `getAndSetListDetail`。页面 `views/songList/Detail/{index.vue,action.ts,scrollState.ts,useKeyBack.ts,useList.ts}`、`views/songList/List/{index.vue,ListView.vue}`。
- 定位 / 滚动：`common/utils/tempListMeta.ts`（`TEMP_LIST_META_KEY='temp_list_meta'`、`serializeTempListMeta(id)`、`parseTempListMeta(raw)`）配合 `scrollState.ts`；排行榜跳转传完整 `source__boardId` 并持久化来源 id；用轮询重试 + `onScrollEnd` + 读回 `scrollTop`。
- 内联过滤（v1.3.1）：`common/utils/listFilter.ts` `filterMusicIndices(list,keyword)`：先歌名 / 歌手 / 专辑包含分词优先，再字符按序模糊匹配按相似度排序；`tests/listFilter.test.mjs` 锁定。
- 每日推荐：`views/wy/DailyRec/index.vue` + `useAutoSave.ts`；`common/utils/wyDailyRec.ts`（`toOldSongInfo(item)`、`toOldPlaylistInfo(item)` 映射旧结构）；`common/utils/dailyRecAutoSave.ts`：`DAILY_REC_KEEP_COUNT=3`、`DAILY_REC_NAME_RXP=/^\d{2}_\d{2}_daily$/`、`getLogicalDate / buildDailyPlaylistName / isDailyRecPlaylistName / pickDailyRecPlaylistsToRemove / shouldOverwriteDailyRec / pickDuplicateNameListsToRemove / pickDailyRecListToKeep`。开关 `list.isAutoSaveDailyRec` 默认 **false**（自动建歌单是写操作，须用户显式开启）。测试 `dailyRec.test.mjs`(17)、`dailyRecAutoSave.test.mjs`(44)。
- 持久化：主进程 electron-store 保存设置 / 列表 / 播放列表 / 歌词 / 用户 API（`STORE_NAMES` 在 `src/common/constants.ts`），根目录 `LxDatas`；renderer 写 `appSetting` 统一走 `updateSetting`。

### 6.6 WebDAV 同步

- **只同步歌单**：远程 `settings.json`、`user_apis.json` 等必须识别并拦截，不能当歌单覆盖本地；敏感设置键（Cookie、WebDAV 密码等）必须过滤，不得上传 / 覆盖。
- `common/utils/webdavSync.ts` 纯逻辑：`WEBDAV_SENSITIVE_SETTING_KEYS`、`filterWebdavSensitiveSettings`、`normalizeRemoteBasePath`、`buildRemoteFilePath`、`WEBDAV_FILE_NAMES`（含 `settings:'settings.json'`）、`isListsDataShape`、`normalizeRemoteListsData`、`isRemoteNewer`、`isFirstSync`、`computeListsHash`、`decideSyncAction`、`summarizeListsForSync`、`describeWebdavError`、`sanitizeRemoteSettingsForDesktop`、`parseRemoteSettingsForApply`。
- `renderer/utils/webdav.ts` 传输入；`renderer/core/sync/webdavSync.ts`：`getIsSyncing / handleTestConnection / manualUploadLists / manualDownloadLists / syncLists(isManual) / initWebdavSync`、`WEBDAV_LIST_ID = LIST_IDS.DEFAULT`；`renderer/core/sync/listAutoSync.ts`：`markListsChanged / markSelfWrite / initListAutoSync / disposeListAutoSync` 做列表变更自动同步（v1.3.0 引入，v1.3.2 / v1.3.3 只修这里）。界面 SettingSync / SettingBackup 等。
- 测试：`webdavHash.test.mjs`(25)、`webdavSync.test.mjs`(82) 在 `run.mjs`；`webdavTransport.check.cjs`、`webdavE2E.check.mjs` 由 `test:webdav` 单跑，改同步必须都过。

### 6.7 UI、i18n、主题与检查更新

- `renderer/views/`：Search、List、Leaderboard、songList/{List,Detail}、wy/{Playlist,DailyRec}、Download、Setting（SettingBasic / About / Backup / DesktopLyric / Download / DynamicBg / HotKey / List / Network / Odc / OpenAPI / Other / Play / PlayDetail / QualityProbe / Search / Sync / Update 及 UserApi* / DislikeList / PlayTimeout / ThemeEdit / ThemeSelector 等弹窗）。`layout` 组件：Aside、Toolbar、PlayBar、PlayDetail、DynamicBackground.vue、View.vue、ChangeLogModal.vue、UpdateModal.vue、SyncAuthCodeModal.vue、SyncModeModal.vue、PactModal.vue、Icons.vue。
- 背景（v1.4.0）：`common/utils/backgroundOpacity.ts` `customBgMaskOpacity / dynamicBgMaskOpacity / resolveBgMaskOpacity(isCustomBg,customBgOpacity,picOpacity)` 统一语义；设置收拢到 `SettingDynamicBg.vue`，用于 `DynamicBackground.vue`、播放栏与详情页（曾修「播放栏与内容区不一致」「详情页不显示全局背景」「自定义不透明度语义反了」）。测试 `backgroundOpacity.test.mjs`(22)。主题工具 `common/theme`（`npm run build:theme` → `theme/createThemes.js`）；主进程 `utils/index.ts` `getAllThemes / saveTheme / removeTheme / getTheme`；renderer 通过 CSS 变量（如 `--color-primary-light-1000`）消费。
- i18n：`src/lang`（zh-cn / zh-tw 等），`renderer/plugins/i18n.ts`：`window.i18n = createI18n()`。手机端同步 `langId="zh_cn"` 曾致白屏 `reading "search"`，已加语言校验与空值兜底——**不要删**。1.4.1 改了 `zh-cn.json` / `zh-tw.json` 的 `setting__update_unknown_tip`。
- 检查更新 `common/config.ts`：`LX_N_REPO_OWNER='pyyyQWQ'`、`LX_N_REPO_NAME='lx-n-desktop'`、`LX_N_REPO_BRANCH='main'`、`LX_N_HOMEPAGE / LX_N_RELEASES / LX_N_ISSUES`、`updateFeedEnabled=true`；`getUpdateFeedAddress()` 三入口按序回退：① `https://api.github.com/repos/pyyyQWQ/lx-n-desktop/releases/latest`（`github_release`，首选）；② `https://raw.githubusercontent.com/pyyyQWQ/lx-n-desktop/main/publish/version.json`（`direct`）；③ `https://api.github.com/repos/pyyyQWQ/lx-n-desktop/tags`（`github_tags`）。**刻意不加 jsdelivr 等 CDN**（可能缓存上游原版 2.12.6 导致误报）。
- `config.ts` 注释约定：**`publish/version.json` 的 version 必须与最新 GitHub Release 一致，发布新版要更新它**。2026-12-23 方案 A 已把本地 `publish/version.json` 更新为本项目 1.4.1 清单（version 1.4.1、desc 574 字符、history 8 条，3581 字节；不再是上游 2.12.6 全量日志），并由 `tests/updateFeed.test.mjs` 锁定防回归。**已随 `eefb0e3` 提交并经 `462b08d` 合并推送到 main；2026-12-23 发布后经 GitHub contents API 核实远端 version 1.4.1、desc 574、history 8 且不含 2.12.6，第二入口内容已就绪。该测试窗口 raw 主机直连仍 ECONNRESET，实际联网冒烟由 #1/#3 生效**。
- 版本归一化 `common/utils/updateVersion.ts`：`parseUpdateVersion(raw)`（`VERSION_RXP` 取 `v?x.y.z`）；`isUpdateVersionTrusted(version,currentVersion)` 只比主版本号（拒 2.x）；`normalizeUpdateInfo(raw,currentVersion)` 取 `body.version ?? body.tag_name ?? (Array.isArray(body) ? body[0]?.name : undefined)`，返回 `{version, desc: typeof body.name==='string' ? body.name : (typeof body.desc==='string' ? body.desc : ''), history: Array.isArray(body.history) ? body.history : []}`，不合法返回 null。
- `renderer/utils/update.js`：`request(url,retryNum=0)` 用 `httpGet`，`timeout:6000`、headers `Accept: application/vnd.github+json`，失败重试到第 2 次；`getSourceInfo(url)` 调 `normalizeUpdateInfo(body,pkg.version)`，不合法抛 `invalid update feed`；`getVersionInfo(index=0)` 按 `address[index]` 分派 `github_release / github_tags / direct`，catch 后 `index++` 回退，全失败才 throw；`updateFeedEnabled=false` 返回当前版本。此文件同样 `import pkg from '../../../package.json'`，参与版本内联。
- `renderer/core/useApp/useUpdate.ts`：`handleGetVersionInfo()` 失败置 `versionInfo.newVersion = {version:'0.0.0',desc:'',history:[]}`（**不回退旧缓存**，防误报）；`showUpdateModal` 见 `0.0.0` 置 `isUnknown=true,status='error'`，7 天内只自动弹一次失败提示；正常用 `compareVer` 判断最新 / 弹更新日志与弹窗。`SettingUpdate.vue` 显示当前 / 最新版本、未知提示，并用 `openUrl`（`@common/utils/electron`）提供 GitHub Releases 直达链接；`UpdateModal.vue` 弹窗。测试 `tests/updateFeed.test.mjs`(44；其中本地清单/历史防回归 16 条)。真实联网冒烟 `tests/updateOnline.smoke.mjs`（`pnpm smoke:update`）：本地预检 + 按应用顺序探测三入口，报告 HTTP / 耗时 / 版本 / 首个可信入口，首个可信入口低于期望或全失败则退出码 1；`--local-only` 只预检，`--expect` / `--timeout` 可选；不计入 498。`src/main/modules/winMain/autoUpdate.ts` 仍保留 electron-updater 事件通道，但界面检查更新的数据源是上述 GitHub 三入口。

### 6.8 测试体系

- 入口 `tests/run.mjs` 依次动态 import 15 个套件；`tests/ts-resolve-loader.mjs` 让 Node 直接解析 TS / 别名。
- 套件与断言数（实测合计 498，0 失败）：domain 28、cookie 22、wyPlaylist 21、accountLogic 13、updateFeed 44、dailyRec 17、dailyRecAutoSave 44、tempListMeta 25、listFilter 29、webdavHash 25、qualityProbe 55、qualityDescent 27、quality 44、backgroundOpacity 22、webdavSync 82。覆盖：网易云域名 / Cookie / 歌单分批补全 / 账号状态、更新三源与归一化、每日推荐自动存、定位元数据、内联过滤、音质、背景不透明度、WebDAV 哈希与敏感过滤。
- 独立脚本（不在 498 内，别删）：`tests/qualityWhitelist.check.cjs`、`tests/verifyBundle.cjs`、`tests/webdavSyncFlow.check.cjs`、`tests/webdavTransport.check.cjs`、`tests/webdavE2E.check.mjs`；`package.json` 的 `test:webdav` 跑后两个。`tests/updateOnline.smoke.mjs`（`smoke:update`）是更新检查冒烟：默认联网，`--local-only` 仅本地预检；`tests/updateFeed.test.mjs` 的本地清单断言属于 498，冒烟脚本不计入。
- 这些是 Node 隔离测试，不是桌面 E2E；真实接口 / 登录窗 / 打包 / 更新源靠探针与实机。探针只放 `E:\dsh\cache\tmp` 用完清理，不要恢复已删的 19 个 CDP 探针。

## 7. 踩坑总表（完整过程查归档）

### 7.1 网易云接口与登录

| 现象 | 根因 | 解法 / 注意 |
|---|---|---|
| 收藏歌单打不开 | `wy/songList.js` 原用 `POST https://music.163.com/api/linux/forward` + linuxapi eparams，实测 HTTP 403（tengine HTML），重试必失败 | 切 weapi `v3/playlist/detail`；tracks/privileges 只回前 10 首，按每批 100 调 `song/detail` 补全（`wy/utils/playlist.js`），`wyPlaylist.test.mjs` 锁定 |
| 搜歌全 code=400 | `/api/search/song/list/page` 失效 | 改 `cloudsearch/pc` 并适配返回（`wy/musicSearch.js`） |
| 歌曲详情静默截断 | 一次约 300 首被服务端静默截断 | `wy/musicDetail.js` 每批 100 |
| 热门标签重试仍失败 | `getHotTag` 重试误调普通标签接口 | 修目标（`wy/utils/playlist.js`） |
| 网页登录抓不到 Cookie | ① 服务端把 `MUSIC_U` 等写在 `.163.com` 根域，旧过滤只认 `music.163.com` 整串丢弃；② 关窗 `clearStorageData` fire-and-forget 与 `get_cookie` 轮询竞态 / 互锁；③ `updateSetting` 只发 IPC 不同步 merge，校验后立刻请求仍读旧 Cookie；④ 登录页由远端 CDN 下发，脚本来自 `s3.music.126.net` | 过滤放宽到 `music.163.com` 与 `163.com`（仍排除 dun 等子域）；主进程 session 队列串行读写清理 + generation 防旧事件误清；`store/setting.ts` 同步 merge；保留 deny 新窗与 will-navigate 白名单 |
| 同一问题反复出现 | 逆向私有接口无版本承诺，服务端 / CDN 一改就失效；登录页远端下发；本地时序假设 | 只解决当前状态，不消除复发机制；复发先探测真实接口，可考虑接口健康自检 + 备用端点 |
| 调试时以为 get_cookie 总为空 | `!isLoginWindowOpen()` 直接返回空 | 在窗口存活时读；真实流程 `startWebLogin` 先 verify 再 close |

### 7.2 更新源与版本号

| 现象 | 根因 | 解法 / 注意 |
|---|---|---|
| exe 元数据 1.4.1，界面却显示 1.4.0 | `store/index.ts`、`update.js` 直接 import `package.json`，webpack 把 version 内联进 `dist/renderer.js`；首轮在 renderer 构建完后才把 package.json 改 1.4.1 | **先定 package.json version，再重建 renderer，再打包**；校验 `dist/renderer.js` 新版本次数与旧版本为 0，不能只看 exe |
| 不开代理「最新版本：未知 / 获取最新版本信息失败」 | 旧源只有 `raw.githubusercontent.com`（裸连常失败），失败又返回 0.0.0；GitHub 半墙 | 三入口回退（api releases → raw version.json → api tags）；每源 6s × 最多 2 次；归属校验；不回退旧缓存；友好提示 + Releases 链接 |
| 不能简单换 CDN | 历史上 `publish/version.json` 是上游 2.12.6 内容，jsdelivr 等会缓存造成误报；2026-12-23 本地已改为本项目 1.4.1 清单 | 不放第三方 CDN；三源统一 `normalizeUpdateInfo` 拒主版本不符；发版时把已更新的 `publish/version.json` 推到 main |
| 半墙实测（仅当时窗口） | 无代理：github.com 200；api.github.com 与 gitee.com 各 8/8；raw.githubusercontent.com 与 cdn.jsdelivr.net 000；releases.atom 200 但 size=0；gitee 同账号无镜像 | 首选 api.github.com；半墙会波动，故保留多入口与重试 |
| 失败态曾可能误报旧版本 | 失败回退旧缓存 | `useUpdate.ts` 失败统一 0.0.0 未知态，不回退旧缓存 |
| 更新弹窗只有标题、没有详细日志（已知展示限制） | 首选 `github_release` 返回的 Release `name` 被归一化为 desc，history 为空；`getVersionInfo` 首个合法源即返回，不再请求后面含完整清单的 raw | 不影响检测新旧版本；`smoke:update` 会提示。若要让首选源也显示完整日志，可解析 Release `body` 或合并 raw 清单——属可选增强，需用户批准后另改 |

### 7.3 构建与打包

| 现象 | 根因 | 解法 / 注意（归档 §0.6、§24.6、§27.4） |
|---|---|---|
| `build/` 里打好的 exe 消失 | `build-config/pack.js` 开头 `del.sync(['dist/**','build/**'])` 清空两目录 | 先 build 再打包；产物立刻复制到 `build/` 之外（如 `E:/dsh/downloads/LX-N-v<ver>/`） |
| `EBUSY: unlink build\win-unpacked\resources\app.asar` | Restart Manager：锁持有者是 DSH 自身进程（此前用 `ops_inspect_local_file` 十六进制读 asar 留下的句柄） | 以 `NODE_ENV=production` 直接跑 webpack 四目标重建 `dist/`，临时把 `build-pack.js` 的 `directories.output` 改为 `'./build-v141'` 打 setup / portable 后**恢复原值**并清临时目录；**不要再用十六进制读 app.asar**；查版本读 `dist/renderer.js` 或 exe 元数据 |
| Setup 打包 `connect ETIMEDOUT 57.155.223.240:443` | 下载 electron-builder binaries 超时 | 设 `ELECTRON_BUILDER_BINARIES_MIRROR` 与 `ELECTRON_MIRROR` 为 `https://registry.npmmirror.com/-/binary/...`（本次两产物均成功） |
| 日志 `spawn powershell.exe ENOENT` | pnpm 依赖收集回退 manual traversal | 不影响产物，可忽略 |
| NSIS `/S` 静默安装 exit=2、目录为空 | 未定位（引号路径、`MSYS_NO_PATHCONV=1`、`MSYS2_ARG_CONV_EXCL='*'` 都试过，无弹窗） | 列为未验证，不宣称实机安装已验证；需时请用户手动安装 |
| 仓库根出现 `%SystemDrive%/` | 探针把 `%SystemDrive%` 当相对路径展开 | 已清；探针环境与临时文件放 `E:\dsh\cache\tmp`，结束看 git status |
| 构建卡近 20 分钟 | renderer 与 dev 并行 Terser 竞争 | 构建前停 dev / electron 残留 |

### 7.4 Electron、IPC、UI

| 现象 | 根因 | 解法 / 注意（归档 §） |
|---|---|---|
| 对象型设置保存后丢失 | 主进程 `mergeSetting` 只收原始值且只认已有键 | 设置键必须扁平；新增先加 `defaultSetting.ts` 与类型（§44.6） |
| `An object could not be cloned` | Vue 响应式 Proxy 经 IPC | `ListAddModal` 用 `toRaw`（§0.7） |
| 手机端同步 `langId="zh_cn"` 后白屏 `reading "search"` | 语言键不匹配 | `i18n.ts` 已加语言校验与空值兜底，**不要删**（§0.7） |
| 定位只回顶部 / 跳错页 / 重启失效 | 列表未渲染完、`tempListMeta` 残留、排行榜来源 id 未持久化 | 轮询重试 + `onScrollEnd` + 读回 `scrollTop`；传完整 `source__boardId`；持久化来源 id（§21.3、§21.5、§41） |
| 心形按钮 4 轮仍偏小 | 猜 `viewBox` 算法未量实际几何 | 先量几何再改，最终并入操作列（§36.2、§37.6、§38.2、§38.6） |
| 启动偶发 `operation ... aborted` | 原版请求取消竞态 | 未修，已知现象（§0.7） |
| 改完设置紧接着的请求仍用旧值 | renderer `appSetting` 未同步 merge | `updateSetting` 先同步 merge 再异步落盘（1.4.1 已修） |
| 功能被用户否定 | 背景视频、独立任务栏歌词、一键吸附任务栏 | 全量回退、不留半成品；备份仅在 tag `backup-taskbar-lyric` 与 `stash@{0}`（§27–§30） |

### 7.5 环境、同步与回滚

- `ELECTRON_RUN_AS_NODE=1` 让 Electron 变纯 Node、窗口不弹 → `启动开发版.bat` 先清除，手动探针也要清。bat 编码曾撕碎脚本（§12.1），优先用 bash / node 直跑。
- WebDAV 只同步歌单：`settings`、`user_apis` 必须拦截，不得当歌单覆盖；敏感键（Cookie / WebDAV 密码）必须过滤（§14–§16，`webdavSync.test.mjs`）。
- 开发版 / 正式版数据目录已隔离（`-dev`），调试不要写正式目录。
- 回滚手段：git 历史、tag `backup-taskbar-lyric`、`stash@{0}`；不用破坏性 git 命令。DSH 读 asar 的句柄会锁文件，已改用不读 asar 的校验。
- 第三方私有接口没有 SLA；「修好了」只代表当前实测可用。

## 8. 发版 SOP（v1.4.1 实测流程）

1. **先取得用户明确批准**：版本号、commit / push、是否创建 GitHub Release、是否删本地安装包。未批准不 commit / push / 发版；用户说「先不发布」立即停。
2. 改 `package.json` 的 `version`、`README.md` 版本号，新建 `RELEASE_NOTES-v<ver>.md`（中文，含真实大小与哈希）。**先定版本号再重建。**
3. 发布前把 `publish/version.json` 更新为本项目新版本对应内容（`version` 为新版本号，desc 非空，history 从新到旧、无重复且同属本项目主版本）；1.4.1 已完成：清单随 `eefb0e3` 提交并经 `462b08d` 推到 `main`（2026-12-23，GitHub contents API 已核实远端内容）。**以后每版仍须把清单提交并推到 `main`**：`getUpdateFeedAddress()` 第二入口 raw URL 指向 main，只推其他分支不会更新它；清单不一致会被归属校验拒绝（不误报，但入口失效）。
4. 重建四目标：`node build-config/pack.js`，或 `NODE_ENV=production webpack --config build-config/<target>/webpack.config.prod.js`；`app.asar` 被 DSH 锁住时按 §7.3 用临时输出目录，完成后恢复配置并清理。
5. 校验 `dist/renderer.js` 内联版本 == `package.json` version（新版本次数、旧版本应为 0），且新改动标志字符串已进包；跑 `tests/updateOnline.smoke.mjs --local-only`（§5）确认清单版本、history 结构、bundle 内联版本一致。
6. 带 npmmirror 镜像跑 `build-pack.js target=win arch=x64 type=setup` 与 `type=portable`；产物立刻复制到 `build/` 之外（`E:/dsh/downloads/LX-N-v<ver>/`）。
7. 校验 exe FileVersion / ProductVersion、CompanyName `pyyyQWQ`、`sha256sum -c SHA256SUMS.txt`；把真实大小与 SHA256 写进 `RELEASE_NOTES-v<ver>.md`，同步 `README.md`。
8. 跑 `tests/run.mjs` 确认全部通过 0 失败；git status 无 `%SystemDrive%/`、无探针、无 `build-v*` 残留。
9. 仅在用户明确批准后：按功能拆分 commit 并 push；打 annotated tag `v<ver>`；创建 GitHub Release 并上传 Setup、portable、SHA256SUMS.txt（本次 3 个资产均 application/octet-stream）。**不要上传** `.blockmap`、`latest.yml`、`builder-debug.yml`、`win-unpacked`。本环境无 gh CLI、无 GH_TOKEN / GITHUB_TOKEN 环境变量，但 Git Credential Manager 存有 pyyyQWQ 的 GitHub 凭据（只在内存经 `git credential fill` / git 自身认证使用，不打印、不入仓库或文档）。2026-12-23 实测：git 默认 DNS 可能解析到不可达线路，用 `git -c http.curloptResolve=github.com:443:<可达IP> push --atomic --porcelain origin HEAD:refs/heads/baseline-v1.0 HEAD:refs/heads/main refs/tags/v<ver>`（当时 140.82.116.4 可用；仅本次命令生效，不改全局配置）。REST API 可用 `api.github.com`（直连 IP 时须显式 `Host: api.github.com` + SNI）；先 POST `/repos/pyyyQWQ/lx-n-desktop/releases` 建 draft，再逐个 POST `uploads.github.com/repos/pyyyQWQ/lx-n-desktop/releases/<id>/assets?name=<file>`（直连 IP 时 Host/SNI 同为 `uploads.github.com`，Content-Type application/octet-stream，Content-Length 为文件字节数），核对返回的 size/digest 后 PATCH `draft:false, make_latest:'true'`。本次 release id、资产 digest、耗时与遇到的问题见 §10.5。
10. 发布后先跑联网更新检查冒烟 `pnpm smoke:update`（或 §5 的直跑命令）应退出 0：首个可信入口达到期望版本；未发布时退出 1 才是正确报警。再按用户指示清理本地安装包（用户此前说「发完本地就不留安装包了，可以删了」），并更新 §4；未发布前保留 `E:/dsh/downloads/LX-N-v<ver>/`；v1.4.1 已于 2026-12-23 实跑通过并清理，见 §10.5。

### 8.1 v1.4.1 实际提交分组（2026-12-23 已执行并推送；供后续版本参考）

> 以下为实际执行的分组，提交哈希、文件数、合并与远端核验见 §10.5。`package.json` 同时含 1.4.1 版本号与 `smoke:update`，且 `tests/updateFeed.test.mjs` 会校验 package version == publish/version.json，所以两者必须与更新检查代码同组，不能拆到后面的文档提交。后续版本发版仍需用户批准；若文件内容有变，以 `git status` 与 `git diff --stat` 为准。

| 顺序 | 建议提交信息 | 应纳入的文件 |
|---|---|---|
| 1 | `fix(wy): 修复网易云歌单/搜索/歌曲详情接口并恢复网页登录 Cookie` | `src/renderer/utils/musicSdk/wy/songList.js`、`src/renderer/utils/musicSdk/wy/musicSearch.js`、`src/renderer/utils/musicSdk/wy/musicDetail.js`、新增 `src/renderer/utils/musicSdk/wy/utils/playlist.js`；`src/common/utils/neteaseCookie.ts`；`src/main/modules/neteaseLogin/index.ts`、`src/main/modules/neteaseLogin/main.ts`；`src/renderer/store/setting.ts`；`tests/cookie.test.mjs`、新增 `tests/wyPlaylist.test.mjs`、`tests/run.mjs` |
| 2 | `feat(update): 多入口回退检查更新，补齐 v1.4.1 清单与冒烟` | `src/common/config.ts`、新增 `src/common/utils/updateVersion.ts`、`src/renderer/utils/update.js`、`src/renderer/views/Setting/components/SettingUpdate.vue`、`src/lang/zh-cn.json`、`src/lang/zh-tw.json`、`package.json`（版本 1.4.1 + `smoke:update`）、`publish/version.json`、`tests/updateFeed.test.mjs`、新增 `tests/updateOnline.smoke.mjs` |
| 3 | `docs(release): 补充 v1.4.1 发布说明并同步版本指引` | `README.md`、新增 `RELEASE_NOTES-v1.4.1.md` |
| 4 | `docs: 重写交接手册 v2 并归档旧版` | `PROJECT_HANDOFF.md`、新增 `doc/HANDOFF_ARCHIVE-20261223.md` |
| 5 | `chore: 清理过时清单、一次性提示与无引用探针` | 27 个删除：根目录 `PACK-PREP-CHECKLIST.md`、`RELEASE_CHECKLIST_1.1.0.md`、`RELEASE_NOTES-TEMPLATE-NEXT.md`；`doc/CODEX_UPLOAD_PROMPT.md`、`doc/CODEX_UPLOAD_PROMPT-v1.3.0.md`、`doc/images/{app,icon}.png`；`tests/` 下 19 个一次性 CDP 探针 + `cdpClient.cjs` |

- 不在任何提交内：`dist/`、`build/`、`build-v*/`、下载目录里的 exe / 哈希清单（构建产物与发布附件，保持忽略 / 不提交）。v1.4.1 发布后本地 exe 与 build 可删产物已按用户指示清理（§4.3、§10.5）；`dist/` 保留用于测试与内联版本校验。tag `backup-taskbar-lyric` 与 `stash@{0}` 是回滚备份，未提交也不删除。
## 9. 待办与遗留

- **v1.4.1 发布已完成（2026-12-23）**：代码 / 测试 / 清单 / 文档已分组提交并推送；远端 main 与 baseline-v1.0 指向 `462b08d`，annotated tag `v1.4.1`，GitHub Release 正式发布且三资产 digest 核对通过；联网更新冒烟退出 0；本地安装包已清理，`build/` 仅剩一处锁住的解包残留（§4.4）。详见 §4.3、§10.5。后续 v1.4.2+ 需重新获批并按 §8。
- **实机安装验证未做**：用新 Setup 覆盖用户安装目录并启动；NSIS `/S` exit=2 原因未定位；重打包后的包还没有用户实机确认。
- **更新检查 GUI 未实测**：三源回退已过断言测试、真实接口探测与 bundle 校验；应用内不开代理点「检查更新」未自动化实测。真实联网冒烟脚本在 2026-12-23 发布后已实跑退出 0，线上首选入口返回 1.4.1（§4.2、§10.5）。
- 用户提过但未采纳的建议（实现前先获批）：① 接口健康自检 + 备用端点切换；② 登录过期（code=301）主动引导重登（现仅复位状态）。③ 发版前联网冒烟脚本已在方案 A 实现（§10.4），直接运行即可。可选后续：首选 GitHub Release API 可用时更新弹窗只显示标题、完整 history 为空（§7.2），如需展示完整日志另行获批再改。
- 网易云私有接口可能再失效：先复现探测再改 SDK，不假设修复永久有效。原版已知未修：启动偶发 `operation ... aborted`。
- 旧项目残留：`E:\dsh\workspace\LXN\LX-n-desktop-baseline-backup-20261023-1935` 曾是唯一旧基线备份，用户 m01286 说过「关于旧项目的可以删了」；文档重写轮未动仓库外文件，是否仍在需只读确认并获批准后清。归档 `doc/HANDOFF_ARCHIVE-20261223.md` 仍含旧项目历史文字，只是历史资料。
- `publish/` 是上游 COS 工具链，虽本项目不用但保留；`publish/version.json` 不要删，按 §8 更新。

## 10. 变更记录

### 10.1 追加模板（每轮改动后按此追加）

```text
#### <日期> · <轮次 / 主题>
- 需求 / 用户决定：用户原话或确切意图 + 选定方案编号。
- 根因：实测或代码证据（文件:行、错误文本）。
- 改动：实际修改 / 新增 / 删除的文件与关键点；未做哪些事也写明。
- 验证：跑了什么命令、什么结果；区分实测与仅代码检查。
- 遗留状态：未验证项、发布 / 提交 / 推送状态、需用户决定的事项。
```

### 10.2 本轮 · v1.4.1 网易云修复、更新检查与重打包（2026-12-19 ~ 12-23）

- 需求 / 用户决定：用户报告「网易云收藏歌单打不开了，登录网易云抓不到cookie，两个bug修一下，顺便找找有没有其他bug，我去睡觉了，睡完我要完美解决」；随后问「检查更新有没有办法做成不开代理也能检查」，说明「github是半墙状态，时不时能裸连」，选方案 3（不新增外部托管，多 GitHub 入口回退 + 友好失败提示），要求先修好界面版本号再重打包、先不发布（m01104）。
- 根因：歌单 `/api/linux/forward` 实测 403；搜索旧接口 400；歌曲详情大批次静默截断；热门标签重试打错接口；登录 Cookie 写在 `.163.com` 根域被旧过滤丢弃 + 关窗清理与轮询竞态 + renderer 设置未同步合并；界面版本来自 webpack 内联的 package.json（打包顺序错致 exe 1.4.1 / 界面 1.4.0）；更新只查 raw.githubusercontent.com 且失败统一 0.0.0。
- 改动：`songList.js` 切 weapi `v3/playlist/detail` + 新增 `wy/utils/playlist.js` 分批补全；`musicSearch.js` 改 `cloudsearch/pc`；`musicDetail.js` 每批 100；`neteaseCookie.ts` 放宽到官方根域；`neteaseLogin/{main,index}.ts` session 队列串行化与 generation；`store/setting.ts` 同步 merge；`config.ts` 三入口；新增 `updateVersion.ts`；重写 `update.js`；`SettingUpdate.vue` 提示 + Releases 链接；`zh-cn.json` / `zh-tw.json` 文案；`package.json`、`README.md` 升 1.4.1；新增 `RELEASE_NOTES-v1.4.1.md`；测试 `cookie.test.mjs`、新增 `wyPlaylist.test.mjs`、更新 `updateFeed.test.mjs` / `run.mjs`；重跑并重打包，更新哈希与说明。
- 验证：实测网易云歌单 / 搜索 / 歌曲详情 / 歌词 / 评论 / 音质详情接口正常；Electron 登录页可渲染、临时 session 写入 MUSIC_U 后可读且过滤保留；用户 m00863 确认修复后可用；482 断言全通过；新 bundle 内联 `1.4.1` 1 次、`1.4.0` 0 次且含三源更新代码；exe 版本 1.4.1、`sha256sum -c` 通过；无代理 api.github.com 8/8。
- 遗留状态：改动未提交、未推送；Release 未发布；产物保留 `E:/dsh/downloads/LX-N-v1.4.1/`；`publish/version.json` 仍上游 2.12.6，发布前更新；用户说「先不发布」。

### 10.3 本轮 · 交接文档整理 v2 与过时文件清理（2026-12-23）

- 需求 / 用户决定：用户要求交接 md 整理成只给新对话 / 新 AI / 新 agent 这一份就能接手开发，保留开发习惯与项目经验，铁律新增「我的一切命令都先告诉我你准备做什么，我批准后再动」并保持每轮写 md；要求补上游两个仓库；最终选方案 A：原文件归档 + 本文件覆盖重写为单一入口，只改这一个 md，不动源码 / 测试 / 构建 / 包，不 commit / push（m01414「a」）。此前 m01353 批准方案 A 删除 24 个无引用过时文件。
- 根因：旧手册 226 KB / 3712 行 / 46 轮，§0 停在 1.3.3、C 盘旧路径、501 断言、旧项目说明，还引用已删除的 checklist，对新 agent 不可读且误导。
- 改动：旧全文原样归档 `doc/HANDOFF_ARCHIVE-20261223.md`（SHA256 `d9e3a0a1983ba8f56a8d3d8137e74968c74da6d814b7d23a97df51ac3f2b9098`）；删除根目录 3 个过时 md、`doc/CODEX_UPLOAD_PROMPT*.md`、`doc/images/{app,icon}.png`、`tests/` 19 个一次性探针 + `cdpClient.cjs`（共 24 个）；补写上游桌面版 / 手机版仓库；`PROJECT_HANDOFF.md` 重写为本 v2（10 条铁律、接手指南、概览与版本、当前 1.4.1 完整状态、架构地图、踩坑表、发版 SOP、待办、带模板的变更记录）。未改源码 / 测试 / 构建，未 commit / push，未删安装包。
- 验证：清理后直跑 `tests/run.mjs` 15 套件 482 断言全通过；本文引用的现存路径逐一核对；归档与原件复制时 SHA256 一致。
- 遗留状态：发布仍暂停（§9）；后续每轮按 §10.1 追加。

### 10.4 本轮 · v1.4.1 发版前收尾：更新清单、冒烟脚本与提交分组（2026-12-23）

- 需求 / 用户决定：用户 m01496 回「a」批准方案 A（发版前收尾：① 更新 `publish/version.json` 为本项目 1.4.1；② 补更新检查的验证 / 联网冒烟脚本；③ 整理提交分组），m01516「我睡觉去了，你自己做」授权自主完成。仍不实际 commit / push / 创建 Release / 删本地安装包；涉及其他改动继续遵守「一切命令先告知并获批」。
- 根因：`publish/version.json` 是上游 2.12.6 的日志，第二更新入口 raw/main 会被 `normalizeUpdateInfo` 拒绝；没有发版前检查能同时验证本地清单 / 内联版本和真实三入口；50 项改动混在一起需分组。
- 改动：用 ops API 以本项目清单覆盖 `publish/version.json`（version 1.4.1、desc 574 字符、history 8 条从 1.4.0 到 1.0.0，按各版真实发布说明浓缩，最终 3581 字节）；`tests/updateFeed.test.mjs` 追加 16 条本地清单防回归断言（该套件 28→44）；新建 `tests/updateOnline.smoke.mjs`，`package.json` 的 scripts 增加 `smoke:update`；同步本手册。未改运行时代码 / `dist/` / 已打包产物 / 安装包哈希；未 git add / commit / push / Release / 删包。
- 验证（2026-12-23 实测）：直跑 `tests/run.mjs` 15 套件 **498 断言全通过、0 失败**（updateFeed 44）。`tests/updateOnline.smoke.mjs --local-only` 退出 0：pkg/manifest 1.4.1 一致、desc 574 字符、history 8 条合法无重复从新到旧、`dist/renderer.js` 内联 1.4.1。不带 `--local-only` 的联网探测退出 1（预期，未发布）：#1 github_release HTTP 200 / 524ms → 1.4.0（低于期望 1.4.1）；#2 direct 123ms ECONNRESET；#3 github_tags HTTP 200 / 394ms → 1.4.0；共 2/3 入口可信，首个可信入口 1.4.0。脚本按应用相同顺序回退，报告每个入口的网络失败 / 被归属校验忽略 / 可用版本；只有本地预检失败、无任何可信入口、或首个可信入口低于期望才退出 1。未跑 pnpm 包装命令（pnpm 供应链检查可能联网），以同参数 node 直跑验证。完整测试通过后仅对清单 history 的 v1.4.0 文案做过收紧（不改结构、断言或运行时）。
- 遗留状态：发布仍暂停；本地清单更新尚未提交，远端 main 未包含，发版时须推到 main；Release 后跑联网 `smoke:update` 应转通过；应用内 GUI 检查更新仍未自动化实跑；首选 GitHub Release API 可用时更新弹窗只显示 Release 标题、无完整 history，这是已知展示限制（非阻断，可选后续需批准）。提交分组见 §8.1（建议，未执行）。

### 10.5 本轮 · v1.4.1 正式发布：分组提交、推送 main 与 GitHub Release（2026-12-23）

- 需求 / 用户决定：用户 m01582「发布吧」明确批准发布（覆盖此前「先别发布」暂停）；更早 m01011「发布GitHub吧，发完本地就不留安装包了，可以删了」。本轮只做提交、推送、正式 Release、发布后验证与本地清理，未新增功能或改动运行时代码。
- 根因 / 关键约束：更新第二入口 raw URL 指向 main，本地在 baseline-v1.0，而 origin/main 有 5 个仅改 README.md / publish/version.json 的独立提交；选择先把 main 的文档清理整合进新版 README，再按功能拆 5 个提交，最后 `git merge -s ours --no-ff` 生成 `462b08d`，不 force push。首次 `git push` 因半墙解析到不可达线路，报 `Failed to connect to github.com port 443 after 21049 ms`；未改全局配置，用 `git -c http.curloptResolve=github.com:443:140.82.116.4 push --atomic --porcelain origin HEAD:refs/heads/baseline-v1.0 HEAD:refs/heads/main refs/tags/v1.4.1` 约 4 秒成功，两分支与标签原子入库。
- 改动 / 提交：README.md 先经 ops API 整合为 1.4.1 准确现状（122 行 / 6450 字节）。5 个提交：`e44f9fabb979d98219b01ede5ec34215c2f8c8f8` fix(wy) 修复网易云歌单、搜索、歌曲详情接口与网页登录 Cookie（11 文件）；`eefb0e31f8927ebb1b21d520e8ffcb6719cd5345` feat(update) 多入口回退检查更新并同步 v1.4.1 清单与冒烟（10 文件）；`86799ef90302d66184d9c66925fe4bff149e9854` docs(release) 补充 v1.4.1 发布说明并同步版本指引（2 文件）；`d5f5ac42e1f380e18663609bc4f1cdb0a7a045d6` docs 重写交接手册 v2 并归档旧版（2 文件）；`cf0e7c0bdc6c900bbe915478a250ef6883ffc311` chore 清理过时清单、一次性提示与无引用探针（27 文件纯删除）。合并提交 `462b08d39484c8c42b2965f956da756f58e5ffeb`，双亲 `cf0e7c0` 与 origin/main `d602530`。创建 annotated tag `v1.4.1`（tag 对象 `abf6ab87a20f3aa00457b4643ea4a469521f8945`，tagger pyyyQWQ）。
- GitHub Release：创建 draft id `494059597`（name `LX-N 网易云音乐桌面版 v1.4.1`，正文为本地 `RELEASE_NOTES-v1.4.1.md` 全文，draft 期间 API 自动给 untagged 临时 URL 属正常），用 GitHub REST API 上传三件后核对 size/digest 全匹配，再 PATCH `draft:false, make_latest:true`；published_at `2026-12-23T05:31:45Z`（北京时间 13:31:45），正式地址 https://github.com/pyyyQWQ/lx-n-desktop/releases/tag/v1.4.1 。资产均 `application/octet-stream`、state=uploaded：`SHA256SUMS.txt` id `925989235`，227 B，digest `sha256:4f054f8582e595f2b21a3490e371fe02a7db2501799a422e8e42fe52d0dc08a0`；Setup id `925990897`，122284596 B，digest `sha256:c0f3a516aee63475426f04fbf9bdc118fa3a22bb69d80bae5572306e63b984c8`；portable id `925996876`，110590672 B，digest `sha256:8a26e1fe71bbb1b851d44beb71f0890d54df5955b7b0670e77c30e4a4a9fbf24`。凭据仅从 git credential fill 内存使用，未打印或写入；未上传 .blockmap / latest.yml / builder-debug.yml / win-unpacked。
- 清理：线上三资产核对通过后，按 m01011 删除 `E:/dsh/downloads/LX-N-v1.4.1/` 的 Setup / portable 两个 exe（该目录只余小文本 `SHA256SUMS.txt`、`RELEASE_NOTES-v1.4.1.md`），并删除仓库 `build/` 下两份 exe、blockmap、latest.yml、builder-debug.yml、SHA256SUMS 及 win-unpacked 的绝大部分；`build/win-unpacked/resources/app.asar` 两次 rm 均 `Device or resource busy`，保留这 32 MB 解包残留，未强杀宿主。源码、`dist/`、Git 备份 tag/stash 未动。
- 验证（2026-12-23 实测）：① 发布提交树 `462b08d` 跑 `tests/run.mjs` 退出 0，15 套件共 498 通过 0 失败；② `--local-only` 预检退出 0；③ 发布后联网 `tests/updateOnline.smoke.mjs --expect 1.4.1 --timeout 8000` 退出 0：#1 github_release 200/515ms→1.4.1，#2 direct 126ms ECONNRESET 后回退，#3 github_tags 200/450ms→1.4.1，共 2/3 可信、首个可信 1.4.1（raw 主机当时仍不通，但首选 API 已可让应用不开代理检查更新）；④ 未认证 `GET /releases/latest` 200，tag v1.4.1、draft=false、prerelease=false、3 资产 digest 与本地/发布前一致；⑤ `git ls-remote` 核实远端 baseline-v1.0、main 与 v1.4.1^{} 均指向 `462b08d`；⑥ GitHub contents API 读远端 main `publish/version.json`：version 1.4.1、desc 574、history 8 项无重复、1815 字节、不含 2.12.6。
- 经验：直连 IP 的 Node https 请求必须同时设置正确 `servername`（SNI）与显式 `Host` 头，否则 api.github.com 会返回 400 HTML；半墙下 TCP 能连不代表 TLS 线路可用，候选 IP 要实测 HTTPS。GitHub API 偶发 15s 超时，幂等 GET/PATCH 查询当前状态后重试即可；上传资产流式 POST 约 92s（Setup）/ 82s（portable），应对上传结果核对 size/digest 而不是只看 HTTP。
- 遗留状态：v1.4.1 正式发布完成；本记录经 ops API 写入后随本轮文档提交并推送，最终文档提交哈希见 `git log -1`。发布包最终版实机覆盖安装 / 启动与设置页 GUI 检查更新仍未自动化实测（既有未验证项，不因发布而算已测）；首选 GitHub Release API 只有标题、无完整 history 的展示限制仍在 §7.2。

### 10.6 更早简版大事记（详细过程见归档）

- v1.0.0（10-22）独立构建首发 Windows Setup / portable，含网易云登录；多轮品牌、图标、协议与界面治理。
- v1.1.0（10-24）每日推荐、独立更新源、WebDAV 歌单同步、图标替换。v1.2.0（10-28）实机修复、开发版数据隔离、多音质 / 自动回退 / 下载高音质并对齐手机版。
- v1.3.0（11-10）心形喜欢、每日推荐自动存歌单、列表变更自动同步，修封面右键定位与每日推荐重复创建；v1.3.1（11-12）只加内联过滤；v1.3.2 / v1.3.3（11-13）只修 WebDAV 同步与自动同步。
- v1.4.0（11-18）真实音质体系 + 背景设置整合，多次修背景显示与不透明度语义。
- 任务栏歌词试错与回滚：独立任务栏歌词 12 个提交、一键吸附均被否决并全量回退；备份 tag `backup-taskbar-lyric`、`stash@{0} taskbar-lyric-wip` 不是现行功能。
- 归档原文 §45 协作方式、§0.8 铁律来源；本 v2 已把仍有效的习惯与经验提炼进 §0、§2、§7，旧项目内容不再保留在现行手册。

## 11. 延伸资料与索引

- `doc/HANDOFF_ARCHIVE-20261223.md`：原 46 轮完整过程（226 KB / 3712 行，SHA256 `d9e3a0a1983ba8f56a8d3d8137e74968c74da6d814b7d23a97df51ac3f2b9098`），含旧项目记录与各主题 § 编号（如 §0.6 构建、§0.7 Electron 踩坑、§14–§16 同步敏感过滤、§21 / §41 定位、§27–§30 歌词回退、§36–§38 心形、§44.6 设置扁平键、§45 协作）；版本、路径、状态与旧项目信息均已过时，仅查历史细节。
- `RELEASE_NOTES-v1.0.0.md` ~ `RELEASE_NOTES-v1.4.1.md`：各版发布说明；`v1.4.1` 为当前已发布的正式版。
- `README.md`（已同步 1.4.1：下载安装、首次启动与网易云登录、主要功能、已知限制、数据存储、从源码构建、验证说明、安全与隐私、许可证与来源）、`FAQ.md`、`LICENSE`、`licenses/`。
- `publish/`：上游 COS 工具链与 `changeLog.md`（本项目不用）；`publish/version.json` 见 §6.7 / §8。
- 已删除且不再存在：`PACK-PREP-CHECKLIST.md`、`RELEASE_CHECKLIST_1.1.0.md`、`RELEASE_NOTES-TEMPLATE-NEXT.md`、`doc/CODEX_UPLOAD_PROMPT*.md`、`doc/images/*`、19 个 CDP 探针 + `cdpClient.cjs`；考古查归档或 git 历史，不要按旧路径找。
