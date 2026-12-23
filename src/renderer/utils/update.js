import { httpGet } from './request'
import pkg from '../../../package.json'
// 更新源地址清单在 @common/config 的 getUpdateFeedAddress() 中定义（便于测试断言）。
import { updateFeedEnabled, getUpdateFeedAddress } from '@common/config'
import { normalizeUpdateInfo } from '@common/utils/updateVersion'

// TODO add Notice

// 更新源仅指向独立版 LX-N 自己的仓库，多 GitHub 入口回退（应对 GitHub 半墙状态）。
// 刻意不加入 jsdelivr 等 CDN：这些 CDN 可能缓存旧的原版内容（如 2.12.6）。
// 各源返回数据统一经 normalizeUpdateInfo 校验主版本归属，全部失败则显示「获取最新版本信息失败」。
const address = getUpdateFeedAddress()

const request = async(url, retryNum = 0) => {
  return new Promise((resolve, reject) => {
    httpGet(url, {
      timeout: 6000,
      headers: {
        Accept: 'application/vnd.github+json',
      },
    }, (err, resp, body) => {
      if (err || !resp || resp.statusCode != 200) {
        ++retryNum >= 2
          ? reject(err || new Error(resp ? (resp.statusMessage || resp.statusCode) : 'request failed'))
          : request(url, retryNum).then(resolve).catch(reject)
      } else resolve(body)
    })
  })
}

const getSourceInfo = async(url) => {
  return request(url).then((body) => {
    const info = normalizeUpdateInfo(body, pkg.version)
    if (!info) throw new Error('invalid update feed')
    return info
  })
}

export const getVersionInfo = async(index = 0) => {
  if (!updateFeedEnabled) return { version: pkg.version, desc: '', history: [] }
  const [url, source] = address[index]
  let promise
  switch (source) {
    case 'github_release':
    case 'github_tags':
    case 'direct':
      promise = getSourceInfo(url)
      break
    default:
      throw new Error('unsupported')
  }

  return promise.catch(async(err) => {
    index++
    if (index >= address.length) throw err
    return getVersionInfo(index)
  })
}
