import { BrowserWindow, session } from 'electron'
import { isNeteaseMusicUrl } from '@common/utils/neteaseDomain'
import { buildCookieString, filterNeteaseCookies } from '@common/utils/neteaseCookie'

const LOGIN_URL = 'https://music.163.com/login'
// 按实际可发送到 music.163.com 的 URL 取 Cookie：同时涵盖 host-only 与 .163.com / .music.163.com 域，
// 排除 c.dun.163.com、埋点等其他子域的 Cookie。
const LOGIN_COOKIE_URL = 'https://music.163.com/'
export const LOGIN_PARTITION = 'temp:netease-login'

let loginWin: Electron.BrowserWindow | null = null
let windowGeneration = 0

// 同一临时 session 的读取与清理必须按调用顺序串行：
// 否则关闭窗口触发的 clearStorageData 可能和一次 cookies.get 互相锁住，
// 或上一轮异步清理把刚打开的新窗口 Cookie 擦掉。
let sessionQueue: Promise<void> = Promise.resolve()
const enqueueSessionTask = <T>(task: () => Promise<T>): Promise<T> => {
  const result = sessionQueue.then(task, task)
  sessionQueue = result.then(() => undefined, () => undefined)
  return result
}

/**
 * 构建用于登录业务的 Cookie 字符串（仅网易云官方域名，且仅业务必需）。
 * @param cookies cookie 列表
 * @returns "k=v; k2=v2" 字符串
 */
export const buildLoginCookieString = (cookies: Electron.Cookie[]): string => {
  return buildCookieString(cookies)
}

/**
 * 登录成功后从登录专用 session 读取网易云 Cookie。
 * 仅在当前登录窗口对应的 session 上读取，不触碰主窗口会话。
 */
export const getLoginCookies = async(): Promise<string> => {
  try {
    return await enqueueSessionTask(async() => {
      const ses = session.fromPartition(LOGIN_PARTITION)
      const cookies = await ses.cookies.get({ url: LOGIN_COOKIE_URL })
      return buildCookieString(filterNeteaseCookies(cookies))
    })
  } catch (_) {
    return ''
  }
}

const clearLoginSession = async(): Promise<void> => {
  await enqueueSessionTask(async() => {
    try {
      const ses = session.fromPartition(LOGIN_PARTITION)
      await ses.clearStorageData()
      await ses.clearCache()
    } catch (_) {}
  })
}

const destroyWindow = (win: Electron.BrowserWindow | null) => {
  if (win && !win.isDestroyed()) win.destroy()
}

export const openLoginWindow = async(): Promise<boolean> => {
  const generation = ++windowGeneration
  const previous = loginWin
  // 先断开当前窗口引用：旧窗口触发 closed 时不再重复排队清理。
  loginWin = null
  destroyWindow(previous)
  // 等待上一轮清理完成后再建窗；期间如果又被 open/close 调用则本次作废。
  await clearLoginSession()
  if (generation !== windowGeneration) return false

  const ses = session.fromPartition(LOGIN_PARTITION)
  const win = new BrowserWindow({
    width: 460,
    height: 640,
    useContentSize: true,
    resizable: true,
    minimizable: false,
    maximizable: false,
    fullscreenable: false,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#ffffff',
    title: '网易云音乐登录',
    webPreferences: {
      session: ses,
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      enableWebSQL: false,
      spellcheck: false,
    },
  })
  loginWin = win

  // 阻止新窗口（弹窗/外链）直接在 Electron 中打开
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))

  // 导航安全：仅允许网易云官方域名（登录页内部跳转），其余一律阻止。
  // 配合 app.ts 的全局 navigationUrlWhiteList 双保险。
  win.webContents.on('will-navigate', (event, url) => {
    if (!isNeteaseMusicUrl(url)) event.preventDefault()
  })

  win.once('closed', () => {
    // destroy 旧窗口或已被新一次 open/close 替换：旧事件不能清理新会话。
    if (loginWin !== win) return
    loginWin = null
    windowGeneration++
    void clearLoginSession()
  })

  win.once('ready-to-show', () => {
    if (loginWin === win && !win.isDestroyed()) win.show()
  })

  void win.loadURL(LOGIN_URL).catch(() => {})
  return true
}

export const closeLoginWindow = async(): Promise<void> => {
  windowGeneration++
  const win = loginWin
  loginWin = null
  destroyWindow(win)
  await clearLoginSession()
}

export const isLoginWindowOpen = () => !!loginWin
