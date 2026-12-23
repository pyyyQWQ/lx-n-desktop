# LX-N 网易云音乐桌面版 v1.4.1

发布日期：2026-12-23
平台：Windows x64
版本：1.4.1（上一正式版：1.4.0）

本次为修复版本，集中修复网易云音乐接口变更导致的歌单打不开、网页登录抓取不到 Cookie、搜索报错及歌曲详情截断问题，并修复设置页版本号显示与更新检查连通性。二进制仍未做代码签名。

## 下载文件

| 文件 | 大小 |
| --- | ---: |
| `lx-netease-music-desktop-v1.4.1-x64-Setup.exe` | 122284596 字节（116.62 MiB） |
| `lx-netease-music-desktop-v1.4.1-x64-portable.exe` | 110590672 字节（105.47 MiB） |

校验值以随附的 `SHA256SUMS.txt` 为准：

```
c0f3a516aee63475426f04fbf9bdc118fa3a22bb69d80bae5572306e63b984c8  lx-netease-music-desktop-v1.4.1-x64-Setup.exe
8a26e1fe71bbb1b851d44beb71f0890d54df5955b7b0670e77c30e4a4a9fbf24  lx-netease-music-desktop-v1.4.1-x64-portable.exe
```

安装版适合普通安装使用；便携版无需安装，用户数据保存在便携 exe 同目录的 `userData` 中，所在目录必须可写。

## 修复

- **网易云收藏歌单打不开**：歌单详情接口从已失效的 `/api/linux/forward`（实测 HTTP 403）切回可用的 `weapi/v3/playlist/detail`，并按每批 100 首补全歌曲详情，避免只显示前 10 首或被截断。
- **网易云网页登录抓不到 Cookie**：Cookie 域过滤放宽到网易官方根域（新版登录页会把 `MUSIC_U` 写到 `.163.com`）；登录窗口会话清理与读取串行化，消除关闭/重开竞态；登录校验通过后同步写入 renderer 设置。
- **网易云歌曲搜索全部返回 code=400**：从失效的 `/api/search/song/list/page` 切回 `cloudsearch/pc` 并适配返回结构。
- **热门标签重试逻辑错误**：失败时误调用普通标签接口，已修正。
- **歌曲详情批量请求静默截断**：改为每批 100 首请求。
- **设置页「当前版本」仍显示 1.4.0**：webpack 会把 `package.json` 的 version 内联进 `dist/renderer.js`，此前先构建后改版本号导致不一致；已先定 1.4.1 再重建 renderer 并重新打包，界面显示 1.4.1。
- **不开代理时检查更新经常「未知」**：改为三个 GitHub 入口依次回退（`api.github.com` Releases/latest → `raw.githubusercontent.com` publish/version.json → `api.github.com` tags），统一校验版本归属以防误报上游原版 2.12.6；全部失败时给出中文提示与 GitHub Releases 直达链接。

## 已知说明

网易云网页登录页与相关私有接口由服务端/CDN 下发，随时可能再次变更，此类故障不随本版本永久免疫。若再次出现歌单或登录异常，可先对照本版本变化排查接口与 Cookie 域。

更新检查依赖访问 GitHub（半墙状态下偶发可裸连）；三个入口均失败时会明确提示失败并提供手动打开 Releases 的链接，不会误报原版版本。

## 验证

- 自动化测试：全部通过（0 失败），含新增的更新源与版本归一化断言。
- 生产构建：4 个目标全部成功，产物中确认 `dist/renderer.js` 内联版本为 1.4.1、无 `linux/forward` 与旧搜索接口调用。
- 实机接口验证：歌单详情、搜索、登录 Cookie 过滤、歌词、评论、音质详情均返回 200。
