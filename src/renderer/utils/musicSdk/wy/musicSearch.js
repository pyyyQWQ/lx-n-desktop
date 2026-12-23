import { httpFetch } from '../../request'
import { weapi } from './utils/crypto'
import { sizeFormate, formatPlayTime } from '../../index'
import { appSetting } from '@renderer/store/setting'
import { getCsrfFromCookie } from './utils/playlist'

export default {
  limit: 30,
  total: 0,
  page: 0,
  allPage: 1,
  musicSearch(str, page, limit) {
    // /api/search/song/list/page 已实测对任意关键词返回 code=400（搜索结果为空的业务拒绝），
    // 恢复稳定的 cloudsearch/pc；新版接口少返回当前页/总数的需求由旧协议继续满足。
    const cookie = appSetting['common.wy_cookie'] || ''
    const requestObj = httpFetch('https://music.163.com/weapi/cloudsearch/pc', {
      method: 'post',
      headers: {
        origin: 'https://music.163.com',
        Referer: 'https://music.163.com/',
      },
      form: weapi({
        s: str,
        type: 1, // 1: 单曲, 10: 专辑, 100: 歌手, 1000: 歌单, 1002: 用户, 1004: MV, 1006: 歌词, 1009: 电台, 1014: 视频
        limit,
        total: page == 1,
        offset: limit * (page - 1),
        csrf_token: getCsrfFromCookie(cookie),
      }),
    })
    return requestObj.promise.then(({ body }) => body)
  },
  getSinger(singers) {
    return (singers || []).map(singer => singer?.name || '').filter(Boolean).join('、')
  },
  handleResult(rawList) {
    if (!Array.isArray(rawList)) return []
    return rawList.filter(item => item && item.id != null && item.privilege).map(item => {
      const types = []
      const _types = {}
      let size

      if (item.privilege.maxBrLevel == 'hires') {
        size = item.hr ? sizeFormate(item.hr.size) : null
        types.push({ type: 'flac24bit', size })
        _types.flac24bit = {
          size,
        }
      }
      switch (item.privilege.maxbr) {
        case 999000:
          size = item.sq ? sizeFormate(item.sq.size) : null
          types.push({ type: 'flac', size })
          _types.flac = {
            size,
          }
        case 320000:
          size = item.h ? sizeFormate(item.h.size) : null
          types.push({ type: '320k', size })
          _types['320k'] = {
            size,
          }
        case 192000:
        case 128000:
          size = item.l ? sizeFormate(item.l.size) : null
          types.push({ type: '128k', size })
          _types['128k'] = {
            size,
          }
      }

      types.reverse()

      return {
        singer: this.getSinger(item.ar),
        name: item.name ?? '',
        albumName: item.al?.name,
        albumId: item.al?.id,
        source: 'wy',
        interval: formatPlayTime((item.dt || 0) / 1000),
        songmid: item.id,
        img: item.al?.picUrl,
        lrc: null,
        types,
        _types,
        typeUrl: {},
      }
    })
  },
  search(str, page = 1, limit, retryNum = 0) {
    if (++retryNum > 3) return Promise.reject(new Error('try max num'))
    if (limit == null) limit = this.limit
    return this.musicSearch(str, page, limit).then(result => {
      if (!result || result.code !== 200) return this.search(str, page, limit, retryNum)
      const data = result.result || {}
      const list = this.handleResult(data.songs || [])
      this.total = data.songCount || 0
      this.page = page
      this.limit = limit
      this.allPage = Math.ceil(this.total / limit)

      return {
        list,
        allPage: this.allPage,
        limit,
        total: this.total,
        source: 'wy',
      }
    })
  },
}
