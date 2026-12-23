// 更新源 / LX-N 项目地址配置测试（阶段：更新与关于页面独立化）
// 运行：node tests/updateFeed.test.mjs
import {
  LX_N_REPO_OWNER,
  LX_N_REPO_NAME,
  LX_N_REPO_BRANCH,
  LX_N_HOMEPAGE,
  LX_N_RELEASES,
  LX_N_ISSUES,
  updateFeedEnabled,
  getUpdateFeedAddress,
} from '../src/common/config.ts'
import {
  parseUpdateVersion,
  isUpdateVersionTrusted,
  normalizeUpdateInfo,
} from '../src/common/utils/updateVersion.ts'

let passed = 0
let failed = 0
const assert = (label, cond) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`) } else { failed++; console.error(`  ✗ ${label}`) }
}

console.log('LX-N 独立版仓库常量（不应再指向原版 lyswhut/lx-music-desktop）')
assert('owner 为 pyyyQWQ', LX_N_REPO_OWNER === 'pyyyQWQ')
assert('repo 为 lx-n-desktop', LX_N_REPO_NAME === 'lx-n-desktop')
assert('不含 lyswhut 且不含 lx-music-desktop', !/lyswhut|lx-music-desktop/i.test(`${LX_N_REPO_OWNER}/${LX_N_REPO_NAME}`))
assert('default branch 为 main', LX_N_REPO_BRANCH === 'main')
assert('homepage 指向独立仓库', LX_N_HOMEPAGE === 'https://github.com/pyyyQWQ/lx-n-desktop')
assert('releases 指向独立仓库', LX_N_RELEASES === 'https://github.com/pyyyQWQ/lx-n-desktop/releases')
assert('issues 指向独立仓库', LX_N_ISSUES === 'https://github.com/pyyyQWQ/lx-n-desktop/issues')

console.log('更新源 URL 模板（通过常量拼接，应指向独立仓库 main 分支）')
const versionJsonUrl = `https://raw.githubusercontent.com/${LX_N_REPO_OWNER}/${LX_N_REPO_NAME}/${LX_N_REPO_BRANCH}/publish/version.json`
assert('更新源为主仓 main/publish/version.json', versionJsonUrl === 'https://raw.githubusercontent.com/pyyyQWQ/lx-n-desktop/main/publish/version.json')
assert('更新源不含原版标识', !/lyswhut|lx-music-desktop-version-info/.test(versionJsonUrl))

console.log('updateFeedEnabled（当前开启「检查 → 跳 Releases 手动下载」）')
assert('updateFeedEnabled === true', updateFeedEnabled === true)

console.log('更新源地址清单（多 GitHub 入口回退，不依赖可能缓存旧原版内容的 CDN）')
const feed = getUpdateFeedAddress()
assert('更新源共 3 个入口', feed.length === 3)
assert('首选 api.github.com releases/latest', feed[0][0] === 'https://api.github.com/repos/pyyyQWQ/lx-n-desktop/releases/latest' && feed[0][1] === 'github_release')
assert('包含 raw.githubusercontent.com publish/version.json', feed[1][0] === versionJsonUrl && feed[1][1] === 'direct')
assert('包含 api.github.com tags', feed[2][0] === 'https://api.github.com/repos/pyyyQWQ/lx-n-desktop/tags' && feed[2][1] === 'github_tags')
for (const [url, source] of feed) {
  assert(`入口 ${source} 不含 jsdelivr/fastly/gcore CDN`, !/(jsdelivr|gcore|cdn\.stsky)/.test(url))
  assert(`入口 ${source} 不含原版标识`, !/lyswhut|lx-music-desktop-version-info/.test(url))
}

console.log('版本归一化与归属校验')
assert('解析 v1.4.1 -> 1.4.1', parseUpdateVersion('v1.4.1') === '1.4.1')
assert('解析 1.4.1 -> 1.4.1', parseUpdateVersion('1.4.1') === '1.4.1')
assert('拒绝非法 tag', parseUpdateVersion('release-foo') === null)
assert('拒绝上游 2.12.6', !isUpdateVersionTrusted('2.12.6', '1.4.1'))
assert('Release JSON 归一化', normalizeUpdateInfo({ tag_name: 'v1.4.1', name: 'LX-N 1.4.1' }, '1.4.1')?.version === '1.4.1')
assert('version.json 归一化', normalizeUpdateInfo({ version: '1.4.1', desc: 'x', history: [] }, '1.4.1')?.version === '1.4.1')
assert('tags 数组归一化', normalizeUpdateInfo([{ name: 'v1.4.1' }], '1.4.1')?.version === '1.4.1')
assert('拒绝上游 2.12.6 数据', normalizeUpdateInfo({ version: '2.12.6' }, '1.4.1') === null)


console.log('本地更新清单 publish/version.json（应为本项目 1.x 清单，不再是上游 2.12.6 全量日志）')
const { readFileSync } = await import('node:fs')
const readJson = (rel) => JSON.parse(readFileSync(new URL(rel, import.meta.url), 'utf8'))
const pkg = readJson('../package.json')
let localFeed = null
try { localFeed = readJson('../publish/version.json') } catch (err) { console.error('  读取 publish/version.json 失败:', err.message) }
assert('清单可解析为对象', !!localFeed && typeof localFeed === 'object' && !Array.isArray(localFeed))
assert('清单 version 与 package.json 一致', localFeed?.version === pkg.version)
assert('清单 version 为规范版本号', parseUpdateVersion(localFeed?.version) === pkg.version)
assert('package.json 版本属于 LX-N 1.x 版本线', isUpdateVersionTrusted(String(pkg.version), '1.4.1'))
const localInfo = normalizeUpdateInfo(localFeed, pkg.version)
assert('清单通过归一化且版本与本项目一致', localInfo?.version === pkg.version)
assert('清单 desc 为非空字符串', typeof localFeed?.desc === 'string' && localFeed.desc.trim().length > 0)
assert('清单 history 为非空数组', Array.isArray(localFeed?.history) && localFeed.history.length > 0)
const history = Array.isArray(localFeed?.history) ? localFeed.history : []
const historyVersions = history.map(item => item?.version)
assert('history 每条都有规范 version 与非空 desc', history.length > 0 && history.every(item => parseUpdateVersion(item?.version) === item?.version && typeof item?.desc === 'string' && item.desc.trim().length > 0))
assert('history 全部属于 LX-N 主版本线', history.length > 0 && history.every(item => isUpdateVersionTrusted(parseUpdateVersion(item?.version) ?? '', pkg.version)))
assert('history 版本无重复', new Set(historyVersions).size === history.length)
assert('history 不包含顶层当前版本', !historyVersions.includes(pkg.version))
assert('history 最新一条为 1.4.0（上一正式版）', history[0]?.version === '1.4.0')
assert('history 最早一条为 1.0.0', history[history.length - 1]?.version === '1.0.0')
assert('history 保留 desc/history 给更新弹窗', localInfo?.desc === localFeed?.desc && localInfo?.history?.length === history.length)
assert('清单不含上游 2.12.6 版本记录', !historyVersions.includes('2.12.6') && localFeed?.version !== '2.12.6')
assert('清单数据在错误的当前主版本下会被拒绝', normalizeUpdateInfo(localFeed, '2.0.0') === null)

console.log(`\n结果: 通过 ${passed}, 失败 ${failed}`)
if (failed) process.exit(1)