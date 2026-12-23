// 网易云歌单详情辅助逻辑回归（纯函数，无网络依赖）
import { getCsrfFromCookie, isCompletePlaylistDetail, splitIntoBatches } from '../src/renderer/utils/musicSdk/wy/utils/playlist.js'

let passed = 0
let failed = 0
const assert = (label, cond) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`) } else { failed++; console.error(`  ✗ ${label}`) }
}
const fullBody = n => {
  const ids = Array.from({ length: n }, (_, i) => ({ id: 1000 + i }))
  return { playlist: { trackIds: ids, tracks: ids.map(x => ({ id: x.id, name: `song-${x.id}` })) }, privileges: ids.map(x => ({ id: x.id })) }
}

console.log('getCsrfFromCookie')
assert('精确读取 __csrf', getCsrfFromCookie('MUSIC_U=t; __csrf=abc123; NMTID=x') === 'abc123')
assert('读取旧名 _csrf', getCsrfFromCookie('_csrf=old') === 'old')
assert('值内允许等号', getCsrfFromCookie('__csrf=a=b') === 'a=b')
assert('不接受相似键名', getCsrfFromCookie('X__csrf=fake; no_csrf=bad') === '')
assert('空 Cookie 返回空串', getCsrfFromCookie('') === '' && getCsrfFromCookie(null) === '')

console.log('isCompletePlaylistDetail')
assert('空歌单可直接展示', isCompletePlaylistDetail(fullBody(0)) === true)
assert('少歌单三数组齐全可直接展示', isCompletePlaylistDetail(fullBody(10)) === true)
assert('102 首齐全可直接展示', isCompletePlaylistDetail(fullBody(102)) === true)
const truncated = fullBody(107); truncated.playlist.tracks = truncated.playlist.tracks.slice(0, 10); truncated.privileges = truncated.privileges.slice(0, 10)
assert('新版接口仅回前10首时必须走详情回退', isCompletePlaylistDetail(truncated) === false)
const onlyTrackIds = fullBody(107); onlyTrackIds.playlist.tracks = []; onlyTrackIds.privileges = []
assert('privileges 与 trackIds 同长但 tracks 为空不算完整', isCompletePlaylistDetail(onlyTrackIds) === false)
const omitOne = fullBody(20); omitOne.playlist.tracks.pop()
assert('tracks 缺一首不算完整', isCompletePlaylistDetail(omitOne) === false)
const wrongId = fullBody(20); wrongId.privileges[19] = { id: 999999 }
assert('privileges ID 不匹配不算完整', isCompletePlaylistDetail(wrongId) === false)
const dupPriv = fullBody(20); dupPriv.privileges[19] = { id: 1000 }
assert('privileges 重复顶替不算完整', isCompletePlaylistDetail(dupPriv) === false)
const unordered = fullBody(20); unordered.playlist.tracks.reverse(); unordered.privileges.reverse()
assert('顺序不同但 ID 集合一致可用', isCompletePlaylistDetail(unordered) === true)
assert('缺少 privileges 不算完整', isCompletePlaylistDetail({ playlist: { trackIds: [{ id: 1 }], tracks: [{ id: 1 }] } }) === false)
assert('空响应不抛异常', isCompletePlaylistDetail(null) === false)

console.log('splitIntoBatches')
assert('空数组返回空批次', splitIntoBatches([], 100).length === 0)
const ids107 = Array.from({ length: 107 }, (_, i) => i + 1)
const b107 = splitIntoBatches(ids107, 100)
assert('107 首拆为 100+7 两批', b107.length === 2 && b107[0].length === 100 && b107[1].length === 7)
assert('分批合并保持原顺序', b107.flat().join(',') === ids107.join(','))
const ids1000 = Array.from({ length: 1000 }, (_, i) => i + 1)
assert('1000 首拆为 10 批各 100，不丢不重', splitIntoBatches(ids1000, 100).length === 10 && splitIntoBatches(ids1000, 100).flat().length === 1000)
assert('非法批大小抛出 RangeError', (() => { try { splitIntoBatches([1], 0); return false } catch (e) { return e instanceof RangeError } })())

console.log(`\n结果: 通过 ${passed}, 失败 ${failed}`)
if (failed) process.exit(1)
