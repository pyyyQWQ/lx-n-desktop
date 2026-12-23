/**
 * LX-N 更新源版本号归一化与归属校验（纯函数，便于测试断言）。
 *
 * 背景：GitHub 处于半墙状态，多个入口（api.github.com / raw.githubusercontent.com）
 * 轮流可用；各入口返回结构不同（Release tag_name、version.json 的 version、tags[].name）。
 * 同时必须拒绝沿用上游原版内容（如 2.12.6）造成的误报。
 */

const VERSION_RXP = /^v?(\d+\.\d+\.\d+(?:[-.][0-9A-Za-z.-]+)?)$/

/**
 * 从 tag_name / version 字符串中提取规范版本号；不合法返回 null。
 */
export const parseUpdateVersion = (raw: unknown): string | null => {
  if (typeof raw !== 'string') return null
  const match = VERSION_RXP.exec(raw.trim())
  return match ? match[1] : null
}

/**
 * 校验版本归属：只允许与当前应用主版本一致，避免上游原版 2.x 内容误报。
 */
export const isUpdateVersionTrusted = (version: string, currentVersion: string): boolean => {
  const currentMajor = currentVersion.split('.')[0]
  return version.split('.')[0] === currentMajor
}

/**
 * 将各更新源返回的数据归一化为 useUpdate.ts 期望的结构。
 * 返回 null 表示数据不可用或不属于 LX-N 版本线。
 */
export const normalizeUpdateInfo = (raw: unknown, currentVersion: string): {
  version: string
  desc: string
  history: unknown[]
} | null => {
  if (!raw || typeof raw !== 'object') return null
  const body = raw as Record<string, any>
  const candidate = body.version ?? body.tag_name ?? (Array.isArray(body) ? body[0]?.name : undefined)
  const version = parseUpdateVersion(candidate)
  if (!version || !isUpdateVersionTrusted(version, currentVersion)) return null
  return {
    version,
    desc: typeof body.name === 'string' ? body.name : (typeof body.desc === 'string' ? body.desc : ''),
    history: Array.isArray(body.history) ? body.history : [],
  }
}
