# LX-N 网易云音乐桌面版

LX-N 是 **LX Music 桌面版** 的独立 Windows 衍生构建，重点补充网易云音乐账号网页登录、用户歌单、歌曲喜欢等能力，并持续加入每日推荐、WebDAV 歌单同步、音质选择与背景设置等改进。

当前正式版本：**1.4.1**（Windows x64，Electron 42.11.6）。本版修复说明见 [RELEASE_NOTES-v1.4.1.md](RELEASE_NOTES-v1.4.1.md)。

> 本项目仍是独立构建，不是 LX Music 官方的统一版本，也不代表上游项目的发布承诺。安装包目前未做代码签名，请从你信任的发布页下载并核对 SHA-256。

发布页：<https://github.com/pyyyQWQ/lx-n-desktop/releases>

## 下载与安装

正式版提供两个 Windows x64 产物：

| 文件 | 用途 |
| --- | --- |
| `lx-netease-music-desktop-v1.4.1-x64-Setup.exe` | 常规安装版，创建开始菜单和桌面快捷方式，可在“应用和功能”中卸载 |
| `lx-netease-music-desktop-v1.4.1-x64-portable.exe` | 单文件便携版，无需安装，适合放在可写的独立目录中使用 |

校验值见发布目录中的 `SHA256SUMS.txt` 或对应 Release 说明。

### 安装版

1. 双击 `Setup.exe`。
2. 阅读并接受许可协议，选择安装目录。
3. 安装完成后从开始菜单或桌面快捷方式启动 `LX-N Music`。
4. 普通用户无需安装 Node.js、pnpm，也无需执行 `pnpm dev`。

由于当前安装包未签名，Windows SmartScreen 可能显示“未知发布者”。在确认文件来源和 SHA-256 正确后，才应继续运行。

### 便携版

直接双击 `lx-netease-music-desktop-v1.4.1-x64-portable.exe`。程序会把运行文件解压到系统临时目录，但**用户数据保存在便携版 exe 同目录的 `userData` 文件夹**。因此：

- 便携版所在目录必须可写；
- 不建议把便携版直接放进 `Program Files`；
- 移动应用时，应同时移动 `userData` 文件夹；
- 不要在程序运行时删除 `userData`。

## 首次启动与网易云登录

1. 首次启动会出现许可协议，阅读后点击“接受”。
2. 打开“设置” → “网易云账号”。
3. 点击“网页登录”，在打开的网易云官方页面完成登录。
4. 登录成功后，可从左侧“我的网易云歌单”进入用户歌单。

网页登录只打开网易云官方登录页，应用不会直接收集账号密码。登录会话 Cookie 按现有设计保存在本地数据目录中，**属于敏感数据，请勿分享、截图或上传数据目录**。

如果已有有效的 Cookie，也可在设置中手动填写并使用“验证并保存”。Cookie 会随网易云服务端状态变化而失效，届时请重新登录。

## 主要功能

- 独立桌面构建与独立数据目录，不与原版 LX Music 混用数据目录
- 网易云网页登录、登录状态恢复、我的网易云歌单与歌曲喜欢
- 每日推荐、自动保存歌单、列表内联过滤与变更自动同步
- WebDAV 歌单同步、多平台音质选择与自动回退
- 全局动态背景、自定义背景及不透明度设置
- 保留 LX Music 既有播放、列表、搜索、歌词、主题和设置能力
- 便携版数据跟随程序目录

## 已知限制

- 当前只提供 Windows **x64** 安装版与便携版；未构建或验证 x86、ARM64、Windows 7/8。
- 安装包与便携版均**未签名**，可能出现 SmartScreen 或未知发布者提示。
- 在线歌曲播放依赖用户自行配置的可用音乐源；本项目不内置音频服务。
- 网易云网页登录、歌单与搜索依赖其非公开接口及远端登录页，服务端或 CDN 调整可能导致临时失效；检查更新使用 GitHub 多入口回退，但网络波动时仍可能暂时失败。
- 卸载程序不会自动删除 `%APPDATA%\lx-netease-music-desktop` 下的用户数据。如需彻底清除，请先退出应用，再手动删除该目录。

## 数据存储位置

| 运行方式 | 用户数据目录 |
| --- | --- |
| 安装版（默认） | `%APPDATA%\lx-netease-music-desktop` |
| 便携版 | `<便携版 exe 所在目录>\userData` |
| 安装版且安装目录存在 `portable` 子文件夹 | `<安装目录>\portable\userData` |

数据库、设置和登录状态位于上述目录的 `LxDatas` 子目录中，例如：

- `config_v2.json`：应用设置；网易云 Cookie 按现有设计保存在本地
- `lx.data.db`：本地数据库
- `user_api.json`、`hot_key.json` 等：其他本地配置

这些目录是用户私有数据，不会被有意打包进安装包。请勿提交或发布 `userData`、`LxDatas`、Cookie、Token、日志或数据库。

## 从源码构建

要求：

- Node.js 22 或更高版本
- pnpm 11 或兼容版本
- Windows x64 构建环境

常用命令：

```powershell
pnpm install
pnpm test
pnpm run build
pnpm run pack:win:setup:x64
pnpm run pack:win:portable:x64
```

构建产物位于 `build/`。生产打包使用项目已有 Electron Builder 配置；`npmRebuild: false` 表示复用仓库中已准备好的原生依赖，发布机无需安装 Visual Studio。若要更换 Electron/Node ABI 或架构，应重新准备对应的 `better-sqlite3`、`bufferutil`、`utf-8-validate` 等原生模块。

更新检查冒烟可用 `pnpm run smoke:update`（完整联网检查）或 `pnpm run smoke:update -- --local-only`（只核对本地清单与构建产物）。

## 验证说明

v1.4.1 发布准备中实际执行并通过：

- 自动化测试：15 个套件、498 条断言，0 失败
- 主进程、渲染器、桌面歌词、渲染器脚本四套生产编译
- 检查更新本地预检与联网探测（发布前实测 GitHub API 回退可用）
- Windows x64 Setup 与便携版打包，产物哈希已写入 `SHA256SUMS.txt`

自动化测试、接口探测和打包成功不等同于对最终安装包真实账号全流程的实机验收；安装、登录与播放体验请以实际使用环境为准。

## 许可证与来源

本项目基于 [LX Music 桌面版](https://github.com/lyswhut/lx-music-desktop) 的源码继续开发，遵循 [Apache License 2.0](LICENSE)。上游版权归原作者（落雪无痕 / lyswhut）及贡献者所有；LX-N 的衍生修改由维护者 **pyyyQWQ** 负责。

项目内字体、图片、音频滤镜及其他第三方资源的许可证与归属信息见 `licenses/` 及对应源文件。使用本项目时请同时遵守上游项目协议与所在地法律法规，尊重音乐版权。
