// 출처 확인 공용 코드: 정규화, 텍스트 추출, 판정.
import {parse} from 'node-html-parser'
import https from 'node:https'
import {sourceKey} from './validate.mjs'

export function normalize(s) {
  return String(s).normalize('NFC')
    .replace(/[“”„‟″「」『』"]/g, '"')
    .replace(/[‘’‚‛′`']/g, "'")
    .replace(/[‐-―−﹘﹣－]/g, '-')
    .replace(/[  -​ 　﻿]/g, ' ')
    .replace(/\s+/g, ' ').trim()
}

// 블록 태그 경계에는 공백을 넣는다. '안다든지</P><P>이러면' 이 '안다든지이러면' 으로 붙지 않게 하려는 것이다.
const BLOCK_TAGS = ['p', 'br', 'div', 'li', 'ul', 'ol', 'dd', 'dt', 'tr', 'td', 'th', 'table', 'h[1-6]', 'blockquote', 'section', 'article', 'header', 'footer', 'pre', 'hr']
const BLOCK_TAG_RE = new RegExp(`<(/?(?:${BLOCK_TAGS.join('|')}))(?=[\\s/>])`, 'gi')

// node-html-parser 는 '<SCRIPT>' 를 '</script>' 로 닫으면 닫는 태그를 찾지 못해 그 뒤를 모두 버린다. 원문 텍스트 요소의 태그 이름을 소문자로 맞춘다.
// cdc.gov/pcd 의 2009년 글이 이 꼴이었다(2026-12-06).
const RAW_TAG_RE = /<(\/?)(script|style|noscript|template)(?=[\s/>])/gi
const LD_JSON_RE = /<script[^>]*type=["']?application\/ld\+json["']?[^>]*>([\s\S]*?)<\/script>/gi
const articleBodies = v => !v || typeof v !== 'object' ? [] : Array.isArray(v) ? v.flatMap(articleBodies)
  : [...(typeof v.articleBody === 'string' ? [v.articleBody] : []), ...Object.entries(v).filter(([k]) => k !== 'articleBody').flatMap(([, x]) => articleBodies(x))]

const jsonStrings = v => typeof v === 'string' ? [v] : v && typeof v === 'object' ? Object.values(v).flatMap(jsonStrings) : []

export function extractText(body, contentType = '') {
  if (/html|xml/i.test(contentType) || /^\s*<(!doctype|html)/i.test(body)) {
    const root = parse(body.replace(RAW_TAG_RE, (_, c, t) => `<${c}${t.toLowerCase()}`).replace(BLOCK_TAG_RE, ' <$1'), {blockTextElements: {script: false, style: false, noscript: false}})
    // ctvnews.ca(Arc) 처럼 본문을 HTML 에 두지 않고 ld+json 의 articleBody 에만 두는 페이지가 있다.
    const bodies = [...body.matchAll(LD_JSON_RE)].flatMap(m => { try { return articleBodies(JSON.parse(m[1])) } catch { return [] } })
    root.querySelectorAll('script,style,noscript,template').forEach(n => n.remove())
    return [root.textContent, ...bodies].join(' ')
  }
  // tile.loc.gov 의 text-services 는 OCR 전문을 JSON 문자열에 \n 이스케이프로 준다. 문자열 값을 풀어 이어 붙인다.
  if (/json/i.test(contentType)) { try { return jsonStrings(JSON.parse(body)).join(' ') } catch { return body } }
  if (/^text\//i.test(contentType) || contentType === '') return body
  // fadedpage.com 은 txt 판 전문을 application/octet-stream 으로 준다(2026-12-09). 제어 문자가 없으면 평문으로 본다.
  if (/octet-stream/i.test(contentType) && !/[\u0000-\u0008\u000e-\u001f]/.test(body.slice(0, 5000))) return body
  return null
}

// 브라우저형 UA 를 봇으로 막는 사이트(Springer 등)가 있어 quote 가 주어지면 UA 를 바꿔 한 번 더 받는다.
// m.dcinside.com 은 모바일 UA 에만 댓글을 본문에 넣어 준다(2026-11-02). curl 은 node:https 대체 요청에 쓰므로 마지막에 둔다.
const USER_AGENTS = ['Mozilla/5.0 (compatible; human-map-source-check)', 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1', 'curl/8.5.0']

// 200 으로 오지만 본문 대신 봇 확인을 띄우는 페이지. PMC 는 간헐적으로 reCAPTCHA 확인 페이지를, Springer/BMC 는 Client Challenge 페이지를 준다.
// www.gov.scot 은 AWS WAF 의 JavaScript 확인 페이지를 202 로 준다(2026-11-18).
export const CHALLENGE_PATTERNS = [/recaptcha\/challengepage/i, /<title>Just a moment\.\.\.<\/title>/i, /<title>\s*One moment, please\.\.\.\s*<\/title>/i, /<title>\s*Client Challenge\s*<\/title>/i, /token\.awswaf\.com\/[^"']*\/challenge\.js/i, /slowAES\.decrypt\(/]

// 200 으로 오지만 본문 대신 사이트 점검 안내를 띄우는 페이지. Statistics Canada 는 VERIFIED 였던 글 자리에 점검 페이지를 줬다(2026-10-21).
// OneFamily 는 "OneFamily - Maintenance" 제목의 점검 페이지를 줬다(2026-10-21). 제목 중간의 maintenance 는 글 제목일 수 있어 끝에 올 때만 본다.
// NBER 는 글과 홈 모두에 사이트 이름 제목의 점검 페이지를 줬고 안내 문장은 CSS 뒤 6494바이트에 있었다(2026-12-10). 그래서 앞 10000자를 본다.
export const MAINTENANCE_PATTERNS = [
  /The NBER website and some associated back-office functions are currently unavailable/i,
  /<title>[^<]*website is currently unavailable/i,
  /<title>\s*(?:[^<]*[-|:–]\s*)?(?:site |website )?(?:under )?maintenance\s*<\/title>/i,
]

// 2xx 로 오지만 본문이 요청 제한 안내뿐인 페이지. PubMed 는 VERIFIED 였던 글에 203 과 "Too Many Requests" 를 줬다(2026-11-03).
// 같은 날 다른 글에는 203 과 "Cookies must be enabled ... reload this page to continue" 쿠키 확인 페이지를 줬다. 홈은 열렸다.
export const RATE_LIMIT_PATTERNS = [/^\s*Too Many Requests\s*$/i, /Cookies must be enabled[\s\S]{0,300}reload this page to continue/i]
// 요청 제한은 글이 사라진 것이 아니라 잠시 뒤 다시 받으라는 응답이다. HTTP 429 와 위 패턴의 본문을 요청 제한으로 본다.
export const isRateLimited = (reason = '') => reason === 'HTTP 429' || reason === '요청 제한'

// 바이트를 Content-Type 의 charset, 없으면 앞부분의 meta charset 으로 디코딩한다. 네이트 뉴스처럼 EUC-KR 로 오는 페이지가 있다.
// 둘 다 없으면 sniffDecode 가 UTF-8, Shift_JIS, EUC-KR 을 가린다.
export function decodeBody(bytes, contentType = '') {
  const head = new TextDecoder('latin1').decode(bytes.subarray(0, 4096))
  const label = (/charset\s*=\s*["']?([\w-]+)/i.exec(contentType) ?? /<meta[^>]+charset\s*=\s*["']?([\w-]+)/i.exec(head))?.[1]
  if (label) try { return new TextDecoder(label).decode(bytes) } catch {}
  return sniffDecode(bytes)
}

// charset 선언이 없으면 UTF-8 로 엄격히 풀어 보고, 실패하면 Shift_JIS 로 풀어 히라가나·가타카나가 나오는지 본다.
// EUC-KR 바이트는 0x82 리드를 쓰지 않아 Shift_JIS 로 풀어도 히라가나가 생기지 않는다. 둘 다 아니면 EUC-KR 이다.
// mhlw.go.jp 의 1999년 통계 페이지가 선언 없는 Shift_JIS 다.
function sniffDecode(bytes) {
  try { return new TextDecoder('utf-8', {fatal: true}).decode(bytes) } catch {}
  try {
    const ja = new TextDecoder('shift_jis', {fatal: true}).decode(bytes)
    if (/[\u3040-\u30ff]/.test(ja)) return ja
  } catch {}
  return new TextDecoder('euc-kr').decode(bytes)
}

// 이 환경의 프록시는 네트워크 승인 목록에 없는 호스트의 CONNECT 에 403 을 준다. Node fetch 는 이것을 cause.code 0, cause.message 'Request was cancelled.' 로 준다(2026-12-21).
const isProxyRejection = e => !e.cause?.code && e.cause?.message === 'Request was cancelled.'
async function fetchOnce(url, ua, {timeout, fetchImpl}) {
  try {
    let res = await fetchImpl(url, {redirect: 'follow', signal: AbortSignal.timeout(timeout), headers: {'user-agent': ua, accept: 'text/html,text/plain,*/*'}})
    // boards.straightdope.com 은 Accept 에 text/html 이 들면 UA 와 상관없이 403 을 주고 */* 에는 글을 준다(2026-12-08).
    if (res.status === 403 || res.status === 406) res = await fetchImpl(url, {redirect: 'follow', signal: AbortSignal.timeout(timeout), headers: {'user-agent': ua, accept: '*/*'}})
    if (!res.ok) {
      // sgsg.hankyung.com 은 글 경로에 403 과 Cloudflare 봇 확인을 준다(2026-11-07). 4xx 본문이 봇 확인이면 그렇게 본다.
      const errBody = res.status >= 400 && res.status < 500 && res.text ? await res.text().catch(() => '') : ''
      if (CHALLENGE_PATTERNS.some(re => re.test(errBody.slice(0, 5000)))) return {ok: false, reason: '봇 확인 페이지'}
      return {ok: false, reason: `HTTP ${res.status}`, ...(res.url && res.url !== url ? {url: res.url} : {})}
    }
    const ct = res.headers.get('content-type') ?? ''
    const body = res.arrayBuffer ? decodeBody(new Uint8Array(await res.arrayBuffer()), ct) : await res.text()
    if (RATE_LIMIT_PATTERNS.some(re => re.test(body.slice(0, 5000)))) return {ok: false, reason: '요청 제한'}
    if (CHALLENGE_PATTERNS.some(re => re.test(body.slice(0, 5000)))) return {ok: false, reason: '봇 확인 페이지'}
    if (MAINTENANCE_PATTERNS.some(re => re.test(body.slice(0, 10000)))) return {ok: false, reason: '점검 페이지'}
    const text = extractText(body, ct)
    return text === null ? {ok: false, reason: `텍스트가 아니다 (${ct})`} : {ok: true, text}
  } catch (e) { return {ok: false, reason: e.name === 'TimeoutError' || e.cause?.code === 'UND_ERR_CONNECT_TIMEOUT' ? '타임아웃' : isProxyRejection(e) ? '프록시 거절' : e.cause?.code ? `${e.message} (${e.cause.code})` : e.message} }
}

// fetch 는 sec-fetch-mode, accept-language 같은 헤더를 덧붙여 Springer 가 UA 를 curl 로 바꿔도 Client Challenge 를 준다.
// node:https 로 헤더를 그대로 보내는 fetch 꼴 함수. 프록시는 NODE_USE_ENV_PROXY=1 이면 https.get 도 따른다.
// fadedpage.com 은 쿠키(세션) 없이 받은 글 경로를 책 소개 페이지로 돌려보내며 세션을 만든다(2026-12-03).
// 그래서 홉마다 Set-Cookie 를 모아 다음 요청에 싣고, 끝이 원래 URL 과 다른 곳이고 쿠키를 받았으면 원래 URL 을 쿠키와 함께 한 번 더 받는다.
export async function httpsFetch(url, {headers = {}, signal, get = https.get} = {}) {
  const jar = new Map()
  const first = await httpsHop(url, {headers, signal, get, jar})
  return first.url !== url && jar.size ? httpsHop(url, {headers, signal, get, jar}) : first
}
function httpsHop(url, {headers, signal, get, jar}, hops = 0) {
  return new Promise((resolve, reject) => {
    const h = jar.size ? {...headers, cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ')} : headers
    const req = get(url, {headers: h, signal}, res => {
      for (const c of [res.headers['set-cookie'] ?? []].flat()) { const m = /^([^=;\s]+)=([^;]*)/.exec(c); if (m) jar.set(m[1], m[2]) }
      const loc = res.headers.location
      if (res.statusCode >= 300 && res.statusCode < 400 && loc && hops < 5) { res.resume(); return resolve(httpsHop(new URL(loc, url).href, {headers, signal, get, jar}, hops + 1)) }
      const chunks = []
      res.on('data', c => chunks.push(c))
      res.on('error', reject)
      res.on('end', () => {
        const buf = Buffer.concat(chunks)
        const bytes = new Uint8Array(buf.buffer, buf.byteOffset, buf.length)
        resolve({ok: res.statusCode >= 200 && res.statusCode < 300, status: res.statusCode, url, headers: new Map([['content-type', res.headers['content-type'] ?? '']]), arrayBuffer: async () => bytes.slice().buffer, text: async () => buf.toString('utf8')})
      })
    })
    req.on('error', reject)
  })
}

// 봇 확인 페이지나 요청 제한을 한 번이라도 받았으면 challengeDelay 만큼 쉬고 UA 목록을 한 번 더 돈다. 그래도 원문이 없거나 받은 본문 모두에 원문이 없으면 fallbackImpl 에 curl UA 로 받는다.
// accesson.kr 은 fetch 에는 초록 절을 뺀 본문을, https.get 에는 초록이 있는 본문을 준다(2026-10-18).
// Springer 는 UA 마다 Client Challenge 와 429 를 섞어 주고, 리다이렉트 끝에 원문 없는 200 을 주기도 한다(2026-11-21).
// 그래서 막힘(봇 확인, 요청 제한)을 받은 적이 있고 원문이 끝내 없으면 마지막 응답이 아니라 그 막힘을 돌려준다. 봇 확인을 요청 제한보다 앞에 둔다.
const blockRank = p => p.ok ? 0 : p.reason === '봇 확인 페이지' ? 2 : isRateLimited(p.reason) ? 1 : 0
export async function fetchText(url, {timeout = 20000, fetchImpl = fetch, fallbackImpl = httpsFetch, quote, challengeDelay = 5000} = {}) {
  let page, blocked
  for (let round = 0; round < 2; round++) {
    if (round) await new Promise(r => setTimeout(r, challengeDelay))
    blocked = undefined
    for (const ua of USER_AGENTS) {
      page = await fetchOnce(url, ua, {timeout, fetchImpl})
      if (page.reason === '프록시 거절') return page
      if (quote === undefined || (page.ok && quoteIn(page.text, quote))) return page
      if (blockRank(page) > (blocked ? blockRank(blocked) : 0)) blocked = page
    }
    if (!blocked) break
  }
  if (!blocked && !page.ok) return page
  const last = await fetchOnce(url, USER_AGENTS.at(-1), {timeout, fetchImpl: fallbackImpl})
  if (last.ok && quoteIn(last.text, quote)) return last
  if (blocked) return blockRank(last) > blockRank(blocked) ? last : blocked
  return page
}

export const quoteIn = (text, quote) => normalize(text).includes(normalize(quote))

// PMC 와 mediahub.seoul.go.kr 은 같은 날 VERIFIED 였던 글을 한 번씩 403, fetch failed 로 줬다가 다음 실행에 다시 줬다(2026-10-20).
// VERIFIED 기록이 있던 파편의 첫 결과에 원문이 없으면 delay 만큼 쉬고 한 번 더 받아 그 결과로 판정한다.
export async function recheckText(url, {quote, wasVerified, fetchText: get = fetchText, delay = 10000} = {}) {
  const page = await get(url, {quote})
  if (!wasVerified || (page.ok && quoteIn(page.text, quote)) || failureKind(page.reason) === 'proxy') return page
  await new Promise(r => setTimeout(r, delay))
  const again = await get(url, {quote})
  // korea.kr 은 같은 날 VERIFIED 였던 글을 한 실행에서 두 번 모두 타임아웃으로 주고 다음 실행에 다시 줬다(2026-12-11).
  // 두 번 모두 연결 실패(타임아웃, 소켓 오류)면 delay 의 세 배를 쉬고 한 번 더 받는다.
  if (again.ok || failureKind(again.reason) !== 'connect' || failureKind(page.reason) !== 'connect') return again
  await new Promise(r => setTimeout(r, delay * 3))
  return get(url, {quote})
}

// 원글이 4xx 일 때 같은 호스트의 / 도 열리지 않으면 글이 아니라 호스트가 이 환경을 막은 것이다(instiz.net, 2026-10-19).
// 원글이 타임아웃일 때 / 도 타임아웃이면 마찬가지다(strathprints.strath.ac.uk, 2026-10-20). / 가 다른 이유(도메인 소멸 등)로 실패하면 막힌 것으로 보지 않는다.
// TLS 인증서 실패(start.umd.edu, scholarworks.iu.edu, archive.carla.umn.edu, 2026-10-21), 5xx(abs.gov.au 503, 2026-10-21),
// 점검 페이지(www150.statcan.gc.ca, 2026-10-21)도 / 가 같은 종류로 실패하면 호스트 장애다(이슈 #6).
// Location 없는 3xx 로 막는 봇 프록시(www.plansponsor.com 의 Sucuri, 2026-10-24)도 / 가 3xx 면 같다.
// 소켓 오류(UND_ERR_SOCKET, ECONNRESET)도 / 가 소켓 오류면 프록시가 호스트로 가는 연결을 끊은 것이다(futurechosun.com, www.82cook.com, 2026-10-24).
// 소켓 오류와 타임아웃은 같은 연결 실패로 묶는다. 같은 호스트가 실행마다 둘을 번갈아 준다(pred.uni-regensburg.de, 2026-10-27).
// 타임아웃과 5xx 도 호스트가 응답하지 못하는 같은 장애로 묶는다. 글은 리다이렉트 뒤 타임아웃, / 는 503 이었다(www.repository.cam.ac.uk, 2026-12-08).
const OUTAGE = new Set(['connect', '5xx'])
const sameKind = (a, b) => a === b || (OUTAGE.has(a) && OUTAGE.has(b))
const TLS_CODE_RE = /\((?:[A-Z_]*CERT[A-Z_]*|ERR_TLS_[A-Z_]+|ERR_SSL_[A-Z_]+|UNABLE_TO_VERIFY_LEAF_SIGNATURE)\)$/
export function failureKind(reason = '') {
  if (/^HTTP 3\d\d$/.test(reason)) return '3xx'
  if (/^HTTP 4\d\d$/.test(reason)) return '4xx'
  if (/^HTTP 5\d\d$/.test(reason)) return '5xx'
  if (reason === '타임아웃') return 'connect'
  if (reason === '프록시 거절') return 'proxy'
  if (reason === '점검 페이지') return 'maintenance'
  if (TLS_CODE_RE.test(reason)) return 'tls'
  if (/\((?:UND_ERR_SOCKET|ECONNRESET)\)$/.test(reason)) return 'connect'
  return null
}

// 리다이렉트로 다른 호스트에 가서 실패했으면 그 호스트의 / 도 본다(www.statcan.gc.ca 가 www150.statcan.gc.ca 로 보내고 그 호스트가 / 부터 403, 2026-11-19).
export async function hostBlocked(url, reason, {fetchImpl = fetch, timeout = 20000, finalUrl} = {}) {
  const kind = failureKind(reason ?? '')
  if (!kind) return false
  if (kind === 'proxy') return true
  const hosts = [url, ...(finalUrl && new URL(finalUrl).host !== new URL(url).host ? [finalUrl] : [])]
  for (const u of hosts) {
    const home = await fetchOnce(new URL('/', u).href, USER_AGENTS.at(-1), {timeout, fetchImpl})
    if (kind === '4xx' ? !home.ok : !home.ok && sameKind(failureKind(home.reason), kind)) return true
  }
  // Gutenberg 미러가 실패하고 같은 글의 www.gutenberg.org 판도 4xx 아닌 이유로 실패하면 Gutenberg 전체 장애다
  // (gutenberg.pglaf.org 963-0.txt 가 타임아웃, 미러 / 는 열림, www.gutenberg.org/ebooks/963 은 503, 2026-11-29). 다른 판이 404 면 글이 사라졌을 수 있다.
  const g = /^gutenberg:(\d+)$/.exec(sourceKey(url))
  if (g && new URL(url).host !== 'www.gutenberg.org') {
    const other = await fetchOnce(`https://www.gutenberg.org/ebooks/${g[1]}`, USER_AGENTS.at(-1), {timeout, fetchImpl})
    if (!other.ok && failureKind(other.reason) && failureKind(other.reason) !== '4xx') return true
  }
  return false
}

// 결과를 기록과 줄 표시에 맞춰 판정한다. 돌려주는 값: {exit: 0|1, note}
export function judge(frag, result, record, {hostBlocked = false, rateLimited = false, challenged = false} = {}) {
  const wasVerified = !!record?.lastVerified
  if (result === 'VERIFIED') return {exit: 0, note: frag.unverified ? '(미확인) 표시를 뗄 수 있다' : ''}
  if (wasVerified) {
    if (frag.vanished) return {exit: 0, note: `소멸 표시가 있다(${frag.vanished} 까지 확인). 그대로 둔다`}
    if (result === 'UNREACHABLE' && challenged) return {exit: 0, note: '봇 확인 페이지를 받았다. 소멸로 보지 않는다'}
    if (result === 'UNREACHABLE' && rateLimited) return {exit: 0, note: '요청 제한을 받았다. 소멸로 보지 않는다'}
    if (result === 'UNREACHABLE' && hostBlocked) return {exit: 0, note: '호스트 전체가 막혀 있다(/ 도 열리지 않음). 소멸로 보지 않는다'}
    return {exit: 1, note: `줄 끝을 (소멸, ${record.lastVerified} 까지 확인) 으로 바꾼다`}
  }
  if (result === 'NOT_FOUND') return {exit: 1, note: '원문이 페이지에 없다. 전사나 출처가 틀렸다'}
  return frag.unverified ? {exit: 0, note: ''} : {exit: 1, note: '열리지 않는다. 줄 끝에 (미확인) 을 붙인다'}
}

export const daysBetween = (a, b) => Math.floor((Date.parse(b) - Date.parse(a)) / 86400000)

// Node 의 fetch 는 HTTPS_PROXY 를 기본으로 따르지 않는다. 프록시 환경이면 NODE_USE_ENV_PROXY=1 로 다시 실행해야 한다.
export const needsProxyReexec = env => !!(env.HTTPS_PROXY || env.https_proxy) && env.NODE_USE_ENV_PROXY !== '1'

// rebase 충돌 때 두 쪽 dev/sources.json 을 URL 합집합으로 합친다. 같은 URL 은 마지막 확인이 늦은 쪽의 결과를 쓰고,
// 첫 확인일은 이른 쪽, 마지막 VERIFIED 일은 늦은 쪽, removed 는 한쪽에만 있어도 남긴다.
export function mergeRecords(ours, theirs) {
  const out = {...ours}
  const max = (x, y) => (!x ? y : !y ? x : x > y ? x : y)
  const min = (x, y) => (!x ? y : !y ? x : x < y ? x : y)
  for (const [url, t] of Object.entries(theirs)) {
    const o = out[url]
    if (!o) { out[url] = t; continue }
    const m = {...((t.last ?? '') > (o.last ?? '') ? t : o)}
    m.first = min(o.first, t.first)
    const lv = max(o.lastVerified, t.lastVerified)
    if (lv) m.lastVerified = lv; else delete m.lastVerified
    if (o.removed || t.removed) m.removed = true
    out[url] = m
  }
  return out
}
