// 网易云歌单详情请求的纯辅助函数（无 Electron / 网络依赖，可直接单测）。
export const getCsrfFromCookie = (cookie = '') => {
  for (const part of String(cookie || '').split(';')) {
    const text = part.trim()
    const index = text.indexOf('=')
    if (index <= 0) continue
    const name = text.slice(0, index).trim()
    if (name == '__csrf' || name == '_csrf') return text.slice(index + 1).trim()
  }
  return ''
}

/**
 * /weapi/v3/playlist/detail 现在可能只返回前 10 首的 tracks/privileges，
 * 即使 trackIds 有数百条。只有三个数组完整、ID 集合一致时才可直接使用。
 */
export const isCompletePlaylistDetail = body => {
  const trackIds = body?.playlist?.trackIds
  const tracks = body?.playlist?.tracks
  const privileges = body?.privileges
  if (!Array.isArray(trackIds) || !Array.isArray(tracks) || !Array.isArray(privileges)) return false
  if (trackIds.length === 0) return true
  if (tracks.length !== trackIds.length || privileges.length !== trackIds.length) return false
  const ids = new Set(trackIds.map(item => String(item?.id)))
  if (ids.size !== trackIds.length) return false
  if (new Set(tracks.map(item => String(item?.id))).size !== trackIds.length) return false
  if (new Set(privileges.map(item => String(item?.id))).size !== trackIds.length) return false
  return tracks.every(item => ids.has(String(item?.id))) && privileges.every(item => ids.has(String(item?.id)))
}

export const splitIntoBatches = (items, size) => {
  if (!Array.isArray(items) || items.length === 0) return []
  if (!Number.isInteger(size) || size <= 0) throw new RangeError('batch size must be a positive integer')
  const batches = []
  for (let i = 0; i < items.length; i += size) batches.push(items.slice(i, i + size))
  return batches
}
