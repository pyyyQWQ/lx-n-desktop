// 网易云登录 Cookie 工具测试（阶段 B2）
// 运行：node tests/cookie.test.mjs
import { buildCookieString, filterNeteaseCookies, isLoginedByCookie } from '../src/common/utils/neteaseCookie.ts'

let passed = 0
let failed = 0
const assert = (label, cond) => {
  if (cond) { passed++; console.log(`  ✓ ${label}`) } else { failed++; console.error(`  ✗ ${label}`) }
}

console.log('buildCookieString')
assert('空数组返回空串', buildCookieString([]) === '')
assert('过滤空 name/value', buildCookieString([{ name: '', value: 'x' }, { name: 'a', value: '' }]) === '')
assert('拼接 k=v', buildCookieString([{ name: 'a', value: '1' }, { name: 'b', value: '2' }]) === 'a=1; b=2')
assert('忽略非法条目', buildCookieString([{ name: 'a', value: '1' }, { name: null, value: '2' }, { name: 'c', value: null }]) === 'a=1')

console.log('filterNeteaseCookies')
const cookies = [
  { name: 'MUSIC_U', value: 'x', domain: '.music.163.com' },
  { name: 'NMTID', value: 'y', domain: '.music.163.com' },
  { name: 'evil', value: 'z', domain: '.music.163.com.example.com' },
  { name: 'other', value: 'q', domain: '.example.com' },
]
const filtered = filterNeteaseCookies(cookies)
assert('只保留网易云域名 cookie', filtered.length === 2)
assert('过滤伪造子域', !filtered.some(c => c.name == 'evil'))
assert('过滤无关域名', !filtered.some(c => c.name == 'other'))
assert('保留 MUSIC_U', filtered.some(c => c.name == 'MUSIC_U'))

console.log('filterNeteaseCookies 网易根域与边界')
const rootCookies = [
  { name: 'MUSIC_U', value: 'root-token', domain: '.163.com' },
  { name: '_ntes_nnid', value: 'n', domain: '.163.com' },
  { name: 'sDeviceId', value: 'd', domain: '.music.163.com' },
  { name: 'hostOnly', value: 'h', domain: 'music.163.com' },
  { name: 'rootExact', value: 'r', domain: '163.com' },
  { name: 'track', value: 'bad', domain: 'dun.163.com' },
  { name: 'sub', value: 'bad', domain: 'reg.163.com' },
  { name: 'fake', value: 'bad', domain: 'evil163.com' },
  { name: 'suffix', value: 'bad', domain: '163.com.evil.test' },
  { name: 'empty', value: 'bad', domain: '' },
]
const rootFiltered = filterNeteaseCookies(rootCookies)
assert('保留 .163.com 网易根域会话 Cookie', rootFiltered.some(c => c.name == 'MUSIC_U'))
assert('保留 .163.com 其他登录配套 Cookie', rootFiltered.some(c => c.name == '_ntes_nnid'))
assert('保留 .music.163.com', rootFiltered.some(c => c.name == 'sDeviceId'))
assert('保留 host-only music.163.com', rootFiltered.some(c => c.name == 'hostOnly'))
assert('保留无前导点 163.com', rootFiltered.some(c => c.name == 'rootExact'))
assert('不保留非根域的其他网易子域', !rootFiltered.some(c => c.name == 'track' || c.name == 'sub'))
assert('不保留伪造后缀与空域', !rootFiltered.some(c => c.name == 'fake' || c.name == 'suffix' || c.name == 'empty'))
assert('大小写归一化 .MUSIC.163.COM', filterNeteaseCookies([{ name: 'MUSIC_U', value: 'x', domain: '.MUSIC.163.COM' }]).length === 1)

console.log('isLoginedByCookie')
assert('含 MUSIC_U 为已登录', isLoginedByCookie('MUSIC_U=abc; NMTID=1') === true)
assert('不含 MUSIC_U 未登录', isLoginedByCookie('NMTID=1') === false)
assert('空串未登录', isLoginedByCookie('') === false)
assert('MUSIC_U 为空值未登录', isLoginedByCookie('MUSIC_U=; NMTID=1') === false)
assert('仅名字包含 MUSIC_U 的子串未登录', isLoginedByCookie('NOT_MUSIC_U=abc; X=MUSIC_U=fake') === false)
assert('网易根域导出的 Cookie 也识别', isLoginedByCookie('_ntes_nnid=n; MUSIC_U=root-token; __csrf=c') === true)

console.log(`\n结果: 通过 ${passed}, 失败 ${failed}`)
if (failed) process.exit(1)