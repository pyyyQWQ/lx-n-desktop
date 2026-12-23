// 更新检查冒烟脚本（发版前本地预检 + 发版后联网验证）。
// 运行：pnpm smoke:update  或  node --no-warnings --experimental-strip-types --experimental-loader=./tests/ts-resolve-loader.mjs tests/updateOnline.smoke.mjs
// 可选参数：--local-only（只做本地预检，不联网）；--expect 1.4.1（期望线上至少可达的版本，默认 package.json 版本）；--timeout 8000（单源超时毫秒，1000..60000）。
// 退出码：0 通过；1 本地预检失败或线上仍未达到期望版本；2 参数错误。本脚本不修改任何文件、不读取 Cookie/Token。
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getUpdateFeedAddress, updateFeedEnabled } from '../src/common/config.ts'
import { isUpdateVersionTrusted, normalizeUpdateInfo, parseUpdateVersion } from '../src/common/utils/updateVersion.ts'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const argv = process.argv.slice(2)

const printUsage = () => {
  console.log('用法: node --experimental-strip-types --experimental-loader=./tests/ts-resolve-loader.mjs tests/updateOnline.smoke.mjs [--local-only] [--expect <版本>] [--timeout <毫秒>]')
}

let localOnly = false
let expectedArg = null
let timeoutMs = 8000
for (let i = 0; i < argv.length; i++) {
  const arg = argv[i]
  if (arg === '--local-only') localOnly = true
  else if (arg === '--help' || arg === '-h') { printUsage(); process.exit(0) }
  else if (arg === '--expect') {
    expectedArg = argv[++i]
    if (!expectedArg || !parseUpdateVersion(expectedArg)) { console.error('--expect 需要一个合法版本号，例如 1.4.1'); process.exit(2) }
  } else if (arg === '--timeout') {
    timeoutMs = Number(argv[++i])
    if (!Number.isInteger(timeoutMs) || timeoutMs < 1000 || timeoutMs > 60000) { console.error('--timeout 必须是 1000 到 60000 之间的整数（毫秒）'); process.exit(2) }
  } else { console.error(`未知参数: ${arg}`); printUsage(); process.exit(2) }
}

// 仅比较 x.y.z 数字段；预发布后缀按低于同号正式版处理（足够用于冒烟判断是否达到目标版本）。
const compareVersions = (a, b) => {
  const pa = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/.exec(a)
  const pb = /^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/.exec(b)
  if (!pa || !pb) return null
  for (let i = 1; i <= 3; i++) {
    const d = Number(pa[i]) - Number(pb[i])
    if (d !== 0) return d < 0 ? -1 : 1
  }
  if (pa[4] && !pb[4]) return -1
  if (!pa[4] && pb[4]) return 1
  if (pa[4] === pb[4]) return 0
  return pa[4] < pb[4] ? -1 : 1
}

const readJson = (rel) => JSON.parse(readFileSync(path.join(root, rel), 'utf8'))
const localErrors = []
const localOK = (msg) => console.log(`  [OK] ${msg}`)
const localFail = (msg) => { localErrors.push(msg); console.error(`  [FAIL] ${msg}`) }

console.log('=== 更新检查冒烟：本地预检 ===')
let pkg, manifest
try { pkg = readJson('package.json') } catch (err) { localFail(`package.json 无法读取或不是合法 JSON: ${err.message}`) }
try { manifest = readJson('publish/version.json') } catch (err) { localFail(`publish/version.json 无法读取或不是合法 JSON: ${err.message}`) }

const pkgVersion = pkg ? parseUpdateVersion(pkg.version) : null
if (!pkgVersion) localFail('package.json version 不合法')
else localOK(`package.json version = ${pkgVersion}`)
if (!updateFeedEnabled) localFail('updateFeedEnabled 为 false，应用不会请求更新源')
else localOK('updateFeedEnabled = true')

const feed = getUpdateFeedAddress()
if (!Array.isArray(feed) || feed.length === 0) localFail('getUpdateFeedAddress() 没有返回任何更新入口')
else {
  localOK(`更新入口 ${feed.length} 个（按应用顺序回退）`)
  for (const [url, source] of feed) console.log(`         ${source}: ${url}`)
}

const targetVersion = pkgVersion ? (expectedArg ? parseUpdateVersion(expectedArg) : pkgVersion) : null
if (pkgVersion) localOK(`本次期望线上版本: ${targetVersion}${expectedArg ? `（--expect 覆盖 package.json ${pkgVersion}）` : ''}`)

if (pkgVersion && manifest) {
  const info = normalizeUpdateInfo(manifest, pkgVersion)
  if (!info) localFail('本地 publish/version.json 无法通过归一化/归属校验（是否仍是上游 2.x 内容？）')
  else {
    if (info.version !== pkgVersion) localFail(`版本不一致: publish/version.json=${info.version}，package.json=${pkgVersion}`)
    else localOK(`更新清单 version = ${info.version}，与 package.json 一致`)
    if (!info.desc.trim()) localFail('更新清单 desc 为空')
    else localOK(`更新清单 desc 非空（${info.desc.length} 字符）`)
    const history = manifest.history
    if (!Array.isArray(history) || history.length === 0) localFail('更新清单 history 缺失或为空')
    else {
      const seen = new Set([info.version])
      let prev = info.version
      let bad = 0
      for (const [i, item] of history.entries()) {
        const label = `history[${i}]`
        if (!item || typeof item !== 'object') { localFail(`${label} 不是对象`); bad++; continue }
        const v = parseUpdateVersion(item.version)
        if (!v || v !== item.version) { localFail(`${label} version 不合规范`); bad++; continue }
        if (!isUpdateVersionTrusted(v, pkgVersion)) { localFail(`${label} ${v} 不属于 LX-N ${pkgVersion.split('.')[0]}.x 版本线`); bad++; continue }
        if (seen.has(v)) { localFail(`${label} ${v} 重复`); bad++; continue }
        if (compareVersions(v, prev) !== -1) { localFail(`${label} ${v} 未按从新到旧排列（上一条 ${prev}）`); bad++; continue }
        if (typeof item.desc !== 'string' || !item.desc.trim()) { localFail(`${label} ${v} 缺少 desc`); bad++; continue }
        seen.add(v); prev = v
      }
      if (!bad) localOK(`更新清单 history ${history.length} 条，版本合法、无重复、从新到旧，最新 ${history[0].version} → 最早 ${history[history.length - 1].version}`)
    }
  }
}

const rendererFile = path.join(root, 'dist', 'renderer.js')
if (!existsSync(rendererFile)) localFail('缺少 dist/renderer.js，请先构建（本地预检要求已有生产构建）')
else if (pkgVersion) {
  const bundle = readFileSync(rendererFile, 'utf8')
  if (!bundle.includes(JSON.stringify(pkgVersion))) localFail(`dist/renderer.js 未内联当前版本 ${pkgVersion}（界面可能仍显示旧版本，需重建 renderer 后重新打包）`)
  else localOK(`dist/renderer.js 内联版本包含 ${pkgVersion}`)
}

if (localErrors.length) {
  console.error(`\n本地预检失败：${localErrors.length} 项，未联网。`)
  process.exit(1)
}
console.log('本地预检通过。')
if (localOnly) {
  console.log('已指定 --local-only，跳过联网探测。注意：这只证明本地已具备发布条件，不代表线上入口已可用。')
  process.exit(0)
}

const describeNetworkError = (err) => {
  if (err?.name === 'AbortError') return `超时（${timeoutMs}ms）`
  const cause = err?.cause?.code || err?.cause?.message || err?.code
  return cause ? `${err.message || err.name} (${cause})` : (err?.message || String(err))
}

const fetchJson = async(url) => {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const resp = await fetch(url, {
      headers: {
        Accept: 'application/vnd.github+json, application/json',
        'User-Agent': 'lx-n-update-smoke',
        'Cache-Control': 'no-cache',
      },
      cache: 'no-store',
      signal: controller.signal,
    })
    const text = await resp.text()
    if (!resp.ok) { const err = new Error(`HTTP ${resp.status} ${resp.statusText || ''}`.trim()); err.httpStatus = resp.status; throw err }
    try { return { body: JSON.parse(text), httpStatus: resp.status } } catch (_) { throw new Error(`HTTP ${resp.status} 但响应不是合法 JSON（前 ${Math.min(text.length, 80)} 字符无法解析）`) }
  } finally { clearTimeout(timer) }
}

console.log('\n=== 更新检查冒烟：联网探测（按应用顺序，首个可信入口生效） ===')
let effective = null
let validCount = 0
for (const [index, [url, source]] of feed.entries()) {
  const started = Date.now()
  try {
    const { body, httpStatus } = await fetchJson(url)
    const ms = Date.now() - started
    const candidate = Array.isArray(body) ? body[0]?.name : (body?.tag_name ?? body?.version)
    const info = normalizeUpdateInfo(body, pkgVersion)
    if (!info) {
      console.log(`  [忽略] #${index + 1} ${source}: HTTP ${httpStatus}，${ms}ms，返回 ${JSON.stringify(candidate) ?? '无版本字段'}，未通过归一化/主版本归属校验，应用会继续回退`)
      continue
    }
    validCount++
    console.log(`  [可用] #${index + 1} ${source}: HTTP ${httpStatus}，${ms}ms → ${info.version}（desc ${info.desc.length} 字符，history ${info.history.length} 条）`)
    if (!effective) effective = { source, index, ...info }
  } catch (err) {
    console.log(`  [失败] #${index + 1} ${source}: ${Date.now() - started}ms，${describeNetworkError(err)}，应用会继续回退`)
  }
}

console.log('\n=== 结论 ===')
if (!effective) {
  console.error(`没有任何入口返回可信版本：应用会显示「获取最新版本信息失败」（可能 GitHub 暂时不可达，稍后重试；或线上清单/标签格式异常）。`)
  process.exit(1)
}
console.log(`首个可信入口: #${effective.index + 1} ${effective.source} → ${effective.version}（共 ${validCount}/${feed.length} 个入口返回可信版本）`)
if (effective.desc.length < 40 || effective.history.length === 0) console.log('  [提示] 首个入口只带简短标题/无历史日志（例如 GitHub Release API 的 name），更新弹窗可能只显示标题；完整日志在 raw publish/version.json 可用时由设置页/更新检查读取。')
const cmp = compareVersions(effective.version, targetVersion)
if (cmp === null) { console.error(`无法比较版本: ${effective.version} 与 ${targetVersion}`); process.exit(1) }
if (cmp < 0) {
  console.error(`[未达标] 应用实际会得到 ${effective.version}，低于期望 ${targetVersion}。`)
  console.error('  若尚未发布/推送：这是预期状态，请先完成发版；若已发布：检查 GitHub Releases/latest 是否已更新，以及 main 分支的 publish/version.json 是否已更新（注意首选入口若返回较低的合法版本，会遮蔽后面的入口）。')
  process.exit(1)
}
if (cmp > 0) console.log(`[通过] 线上可用版本 ${effective.version} 已高于本次期望 ${targetVersion}（更新检查能发现更新的版本）。`)
else console.log(`[通过] 线上首个可信入口已是期望版本 ${targetVersion}，不发代理也可完成更新检查。`)
console.log('联网冒烟通过。')
