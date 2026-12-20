import {test} from 'node:test'
import assert from 'node:assert/strict'
import {normalize, extractText, quoteIn, judge, daysBetween, fetchText, hostBlocked, recheckText, isRateLimited, decodeBody, httpsFetch} from './lib/source.mjs'

test('normalize: 따옴표, 대시, 공백 종류를 맞춘다', () => {
  assert.equal(normalize('“그는” 말했다 – 그리고  떠났다'), '"그는" 말했다 - 그리고 떠났다')
})
test('extractText: HTML 에서 script 를 빼고 텍스트를 뽑는다', () => {
  const t = extractText('<html><body><script>var x="가짜"</script><p>본문 <b>문장</b></p></body></html>', 'text/html')
  assert.ok(t.includes('본문 문장')); assert.ok(!t.includes('가짜'))
  assert.equal(extractText('%PDF', 'application/pdf'), null)
})
test('quoteIn', () => { assert.ok(quoteIn('앞 “인용   문” 뒤', '"인용 문"')); assert.ok(!quoteIn('앞 뒤', '없음')) })
test('judge: 처음 보는 파편', () => {
  const f = {unverified: false, vanished: null}
  assert.equal(judge(f, 'NOT_FOUND', undefined).exit, 1)
  assert.equal(judge(f, 'UNREACHABLE', undefined).exit, 1)
  assert.equal(judge({...f, unverified: true}, 'UNREACHABLE', undefined).exit, 0)
  assert.equal(judge(f, 'VERIFIED', undefined).exit, 0)
  assert.match(judge({...f, unverified: true}, 'VERIFIED', undefined).note, /미확인/)
})
test('judge: 기록에 VERIFIED 가 있던 파편이 사라지면 소멸 표시를 요구한다', () => {
  const rec = {lastVerified: '2026-08-01'}
  const j = judge({unverified: false, vanished: null}, 'NOT_FOUND', rec)
  assert.equal(j.exit, 1); assert.match(j.note, /소멸, 2026-08-01/)
  assert.equal(judge({unverified: false, vanished: '2026-08-01'}, 'UNREACHABLE', rec).exit, 0)
})
test('judge: 소멸 표시가 있는 파편이 열리지 않으면 통과 사유를 붙인다', () => {
  // spouse-financial-concealment [^2] scholarworks.iu.edu, SELF_SIGNED_CERT_IN_CHAIN (2026-10-27)
  const rec = {lastVerified: '2026-10-18'}
  for (const r of ['UNREACHABLE', 'NOT_FOUND']) {
    const j = judge({unverified: false, vanished: '2026-10-18'}, r, rec)
    assert.equal(j.exit, 0); assert.match(j.note, /소멸 표시가 있다/)
  }
})
test('daysBetween', () => assert.equal(daysBetween('2026-01-01', '2026-04-11'), 100))
test('needsProxyReexec: 프록시 환경에서 NODE_USE_ENV_PROXY 가 없으면 다시 실행한다', async () => {
  const {needsProxyReexec} = await import('./lib/source.mjs')
  assert.equal(needsProxyReexec({HTTPS_PROXY: 'http://x'}), true)
  assert.equal(needsProxyReexec({https_proxy: 'http://x'}), true)
  assert.equal(needsProxyReexec({HTTPS_PROXY: 'http://x', NODE_USE_ENV_PROXY: '1'}), false)
  assert.equal(needsProxyReexec({}), false)
})
test('fetchText: 브라우저형 UA 를 봇으로 막는 사이트는 다른 UA 로 다시 받는다', async () => {
  const fetchImpl = async (url, {headers}) => {
    const body = /Mozilla/.test(headers['user-agent']) ? '<html>차단</html>' : '<html>본문 clandestine means</html>'
    return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body}
  }
  fetchImpl.headers = null
  const page = await fetchText('https://example.org/a', {fetchImpl, quote: 'clandestine means'})
  assert.ok(page.ok && quoteIn(page.text, 'clandestine means'))
})
test('fetchText: Accept 헤더에 text/html 이 들면 403 을 주는 사이트는 Accept */* 로 다시 받는다', async () => {
  // boards.straightdope.com/t/cryin-at-work/19029: 2026-12-08 Accept 에 text/html 이 들면 UA 와 상관없이 403, */* 이거나 없으면 200
  const fetchImpl = async (url, {headers}) => /text\/html/.test(headers.accept ?? '')
    ? {ok: false, status: 403, headers: new Map(), text: async () => ''}
    : {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>frustrated at work</html>'}
  const failing = async () => ({ok: false, status: 403, headers: new Map(), text: async () => ''})
  const page = await fetchText('https://boards.straightdope.com/t/cryin-at-work/19029', {fetchImpl, fallbackImpl: failing, quote: 'frustrated at work', challengeDelay: 0})
  assert.ok(page.ok && quoteIn(page.text, 'frustrated at work'))
})
test('fetchText: 모바일 UA 에만 댓글을 주는 페이지는 모바일 UA 로 받는다', async () => {
  // m.dcinside.com/board/bedbug/904: 2026-11-02 iPhone UA 에만 댓글이 본문에 들고 다른 UA 와 node:https 에는 댓글이 없다
  const fetchImpl = async (url, {headers}) => {
    const body = /iPhone/.test(headers['user-agent']) ? '<html>입다물고 조용히하는거지</html>' : '<html>본문만</html>'
    return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body}
  }
  const page = await fetchText('https://m.dcinside.com/board/bedbug/904', {fetchImpl, fallbackImpl: fetchImpl, quote: '입다물고 조용히하는거지'})
  assert.ok(page.ok && quoteIn(page.text, '입다물고 조용히하는거지'))
})
test('fetchText: quote 가 없으면 첫 응답을 그대로 쓴다', async () => {
  let n = 0
  const fetchImpl = async () => { n++; return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'} }
  await fetchText('https://example.org/a', {fetchImpl})
  assert.equal(n, 1)
})
test('fetchText: 200 으로 온 봇 확인 페이지는 UNREACHABLE 로 본다 (PMC 의 reCAPTCHA)', async () => {
  const challenge = '<!doctype html><html><head><base href="https://www.google.com/recaptcha/challengepage/"></head><body>x</body></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => challenge})
  const page = await fetchText('https://pmc.ncbi.nlm.nih.gov/articles/PMC1/', {fetchImpl, fallbackImpl: fetchImpl, quote: 'tendency to limit', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /봇 확인/)
})
test('fetchText: Springer/BMC 의 Client Challenge 페이지는 UNREACHABLE 로 본다', async () => {
  // link.springer.com/article/10.1007/s12160-010-9210-8, bmcpsychiatry.biomedcentral.com/articles/10.1186/1471-244X-10-113: 200 으로 온 3KB 페이지
  const challenge = '<!DOCTYPE html>\n<html>\n  <head>\n    <title>Client Challenge</title>\n  </head>\n  <body>A required part of this site couldn’t load.</body></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => challenge})
  const page = await fetchText('https://link.springer.com/article/10.1007/s12160-010-9210-8', {fetchImpl, fallbackImpl: fetchImpl, quote: 'increase vigilance for threat', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /봇 확인/)
})
test('fetchText: 200 으로 온 점검 페이지는 UNREACHABLE 로 본다 (Statistics Canada)', async () => {
  // www150.statcan.gc.ca/n1/daily-quotidien/250617/dq250617d-eng.htm: 2026-10-21 두 UA 모두 200 으로 온 93KB 점검 페이지
  const down = "<!DOCTYPE html><html><head><title>Statistics Canada - We're sorry! The website is currently unavailable / Statistique Canada : Nous sommes\n        désolés! Le site Web n'est pas disponible pour le moment</title></head><body>x</body></html>"
  let n = 0
  const fetchImpl = async () => { n++; return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => down} }
  const page = await fetchText('https://www150.statcan.gc.ca/n1/daily-quotidien/250617/dq250617d-eng.htm', {fetchImpl, fallbackImpl: fetchImpl, quote: 'feel rushed', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /점검 페이지/)
})
test('fetchText: 제목이 "- Maintenance" 로 끝나는 점검 페이지도 UNREACHABLE 로 본다 (OneFamily)', async () => {
  // www.onefamily.com/our-story/media-centre/2025/5-million-young-adults-avoid-checking-bills-due-to-money-anxiety/: 2026-10-21 200 으로 온 92KB 점검 페이지
  const down = '﻿<!DOCTYPE html>\n<html lang="en">\n<head>\n    <meta charset="UTF-8">\n    <title>OneFamily - Maintenance</title>\n</head><body>x</body></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => down})
  const page = await fetchText('https://www.onefamily.com/our-story/media-centre/2025/5-million-young-adults-avoid-checking-bills-due-to-money-anxiety/', {fetchImpl, fallbackImpl: fetchImpl, quote: 'avoided opening their bills', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /점검 페이지/)
})
test('fetchText: 본문 6KB 뒤에 점검 안내가 오는 NBER 점검 페이지도 UNREACHABLE 로 본다', async () => {
  // www.nber.org/papers/w9140, w31499: 2026-12-10 글과 홈 모두 200 으로 온 7KB 점검 페이지. 안내 문장은 CSS 뒤 6494바이트에 있다
  const down = '<!DOCTYPE html><html><head><title>NBER: National Bureau of Economic Research</title><style>' + 'x'.repeat(6400) + '</style></head><body><h1>NBER Logo</h1><p>The NBER website and some associated back-office functions are currently unavailable. Our IT team is working to restore normal operations.</p></body></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => down})
  const page = await fetchText('https://www.nber.org/papers/w9140', {fetchImpl, fallbackImpl: fetchImpl, quote: 'subjective probabilities of survival', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /점검 페이지/)
})
test('fetchText: 제목 중간에 maintenance 가 든 글은 점검 페이지로 보지 않는다', async () => {
  const article = '<html><head><title>Home maintenance tips for winter - Example</title></head><body><p>avoided opening their bills</p></body></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => article})
  const page = await fetchText('https://example.com/a', {fetchImpl, fallbackImpl: fetchImpl, quote: 'avoided opening their bills', challengeDelay: 0})
  assert.equal(page.ok, true)
})
test('fetchText: fetch 가 봇 확인 페이지만 받으면 node:https 로 curl UA 를 붙여 한 번 더 받는다', async () => {
  // link.springer.com/article/10.1007/s12160-010-9210-8: fetch 는 UA 를 curl 로 바꿔도 Client Challenge, https.get 은 본문(2026-10-17)
  const challenge = '<html><head><title>Client Challenge</title></head></html>'
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => challenge})
  let ua
  const fallbackImpl = async (url, {headers}) => { ua = headers['user-agent']; return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>to increase vigilance for threat</html>'} }
  const page = await fetchText('https://link.springer.com/article/10.1007/s12160-010-9210-8', {fetchImpl, fallbackImpl, quote: 'increase vigilance for threat', challengeDelay: 0})
  assert.ok(page.ok && quoteIn(page.text, 'increase vigilance for threat'))
  assert.equal(ua, 'curl/8.5.0')
})
test('fetchText: fetch 응답 모두에 원문이 없으면 node:https 로 curl UA 를 붙여 한 번 더 받는다', async () => {
  // accesson.kr/healthpsy/v.12/3/631/18715: fetch 로 받은 본문에는 초록 절이 빠지고 https.get 은 초록을 준다(2026-10-18)
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html><head><meta name="description" content="활동형으로 일컬어지는"></head></html>'})
  let ua
  const fallbackImpl = async (url, {headers}) => { ua = headers['user-agent']; return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html><p>활동형으로 일컬어지는</p></html>'} }
  const page = await fetchText('https://www.accesson.kr/healthpsy/v.12/3/631/18715', {fetchImpl, fallbackImpl, quote: '활동형으로 일컬어지는'})
  assert.ok(page.ok && quoteIn(page.text, '활동형으로 일컬어지는'))
  assert.equal(ua, 'curl/8.5.0')
})
test('fetchText: node:https 로도 원문이 없거나 실패하면 fetch 의 응답을 돌려준다', async () => {
  const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>다른 글</html>'})
  const fallbackImpl = async () => { throw new Error('ECONNRESET') }
  const page = await fetchText('https://example.org/a', {fetchImpl, fallbackImpl, quote: '없는 문장'})
  assert.ok(page.ok && quoteIn(page.text, '다른 글'))
})
test('fetchText: 봇 확인 페이지가 한 번 오면 다시 받는다', async () => {
  let n = 0
  const fetchImpl = async () => {
    const body = n++ === 0 ? '<html><head><base href="https://www.google.com/recaptcha/challengepage/"></head></html>' : '<html>본문 tendency to limit</html>'
    return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body}
  }
  const page = await fetchText('https://pmc.ncbi.nlm.nih.gov/articles/PMC1/', {fetchImpl, quote: 'tendency to limit'})
  assert.ok(page.ok && quoteIn(page.text, 'tendency to limit'))
})
test('fetchText: UA 를 모두 돌아도 봇 확인 페이지면 쉬었다가 한 바퀴 더 받는다', async () => {
  let n = 0
  const fetchImpl = async () => {
    const body = n++ < 3 ? '<html><head><base href="https://www.google.com/recaptcha/challengepage/"></head></html>' : '<html>본문 tendency to limit</html>'
    return {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body}
  }
  const page = await fetchText('https://pmc.ncbi.nlm.nih.gov/articles/PMC1/', {fetchImpl, quote: 'tendency to limit', challengeDelay: 0})
  assert.ok(page.ok && quoteIn(page.text, 'tendency to limit'))
  assert.equal(n, 4)
})

test('extractText: 블록 태그 경계에 공백을 넣어 문단을 넘는 원문을 찾는다', () => {
  // kin.naver.com docId=56416069: '안다든지</P><P>이러면' 이 '안다든지이러면' 으로 붙었다
  const t = extractText('<html><body><P>다 안다든지</P><P>이러면 완전</P>줄<br>바꿈<div>가</div><li>나</li></body></html>', 'text/html')
  assert.ok(quoteIn(t, '다 안다든지 이러면 완전'))
  assert.ok(quoteIn(t, '줄 바꿈 가 나'))
  assert.ok(quoteIn(extractText('<html><p>본문 <b>문</b>장</p></html>', 'text/html'), '본문 문장'))
})
test('mergeRecords: rebase 충돌 때 두 쪽 sources.json 을 URL 합집합으로 합친다', async () => {
  const {mergeRecords} = await import('./lib/source.mjs')
  const ours = {
    a: {first: '2026-10-15', last: '2026-10-15', result: 'VERIFIED', lastVerified: '2026-10-15'},
    b: {first: '2026-10-16', last: '2026-10-16', result: 'VERIFIED', lastVerified: '2026-10-16'},
    r: {first: '2026-10-10', last: '2026-10-10', result: 'VERIFIED', lastVerified: '2026-10-10', removed: true},
  }
  const theirs = {
    a: {first: '2026-10-14', last: '2026-10-17', result: 'NOT_FOUND', lastVerified: '2026-10-14'},
    c: {first: '2026-10-17', last: '2026-10-17', result: 'UNREACHABLE'},
    r: {first: '2026-10-10', last: '2026-10-12', result: 'VERIFIED', lastVerified: '2026-10-12'},
  }
  const m = mergeRecords(ours, theirs)
  assert.deepEqual(Object.keys(m).sort(), ['a', 'b', 'c', 'r'])
  assert.deepEqual(m.a, {first: '2026-10-14', last: '2026-10-17', result: 'NOT_FOUND', lastVerified: '2026-10-15'})
  assert.deepEqual(m.b, ours.b)
  assert.deepEqual(m.c, theirs.c)
  assert.equal(m.r.removed, true)
  assert.equal(m.r.lastVerified, '2026-10-12')
})
test('fetchText: EUC-KR 페이지는 Content-Type 이나 meta charset 을 읽어 디코딩한다 (네이트 뉴스)', async () => {
  const html = '<html><head><meta http-equiv="Content-Type" content="text/html; charset=euc-kr"></head><body>평소 미용사가 말 거는 게 싫어 자는 척</body></html>'
  const eucKr = Buffer.from('3c68746d6c3e3c686561643e3c6d65746120687474702d65717569763d22436f6e74656e742d547970652220636f6e74656e743d22746578742f68746d6c3b20636861727365743d6575632d6b72223e3c2f686561643e3c626f64793ec6f2bcd220b9ccbfebbbe7b0a120b8bb20b0c5b4c220b0d420bdc8beee20c0dab4c220c3b43c2f626f64793e3c2f68746d6c3e', 'hex')
  assert.equal(new TextDecoder('euc-kr').decode(eucKr), html)
  for (const ct of ['text/html; charset=EUC-KR', 'text/html']) {
    const fetchImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', ct]]), arrayBuffer: async () => eucKr.buffer.slice(eucKr.byteOffset, eucKr.byteOffset + eucKr.length), text: async () => eucKr.toString('utf8')})
    const page = await fetchText('https://m.news.nate.com/view/20260110n00225', {fetchImpl, quote: '평소 미용사가 말 거는 게 싫어 자는 척'})
    assert.ok(page.ok && quoteIn(page.text, '평소 미용사가 말 거는 게 싫어 자는 척'), ct)
  }
})

// mhlw.go.jp 의 1999년 통계 페이지는 Content-Type 에 charset 이 없고 meta charset 도 없는 Shift_JIS 다(2026-11-05).
test('decodeBody: charset 선언이 없고 UTF-8 이 아니면 Shift_JIS 와 EUC-KR 을 가려 디코딩한다', () => {
  const ja = '<HTML><BODY>男では、「朝起きたとき」「夜寝る前」がともに46.9％と多く</BODY></HTML>'
  const ko = '<html><body>평소 미용사가 말 거는 게 싫어 자는 척</body></html>'
  const sjis = Buffer.from('3c48544d4c3e3c424f44593e926a82c582cd8141817592a98b4e82ab82bd82c682ab8176817596e9905182e9914f817682aa82c682e082c934362e39819382c691bd82ad3c2f424f44593e3c2f48544d4c3e', 'hex')
  assert.equal(decodeBody(sjis, 'text/html'), ja)
  assert.equal(decodeBody(Buffer.from('3c68746d6c3e3c626f64793ec6f2bcd220b9ccbfebbbe7b0a120b8bb20b0c5b4c220b0d420bdc8beee20c0dab4c220c3b43c2f626f64793e3c2f68746d6c3e', 'hex'), 'text/html'), ko)
  assert.equal(decodeBody(Buffer.from(ko), 'text/html'), ko)
})

// instiz.net 은 2026-10-19 오전 VERIFIED 였던 name/49861851 을 저녁에 403 으로 줬고, 홈(/)도 403 이었다. 글이 아니라 호스트가 막은 것이다.
test('judge: 호스트 전체가 막혔으면 VERIFIED 기록이 있어도 소멸 표시를 요구하지 않는다', () => {
  const rec = {first: '2026-10-19', last: '2026-10-19', result: 'VERIFIED', lastVerified: '2026-10-19'}
  const f = {unverified: false, vanished: null}
  const j = judge(f, 'UNREACHABLE', rec, {hostBlocked: true})
  assert.equal(j.exit, 0)
  assert.match(j.note, /호스트/)
  assert.equal(judge(f, 'UNREACHABLE', rec, {hostBlocked: false}).exit, 1)
  assert.equal(judge(f, 'NOT_FOUND', rec, {hostBlocked: true}).exit, 1)
})

test('hostBlocked: 원글이 4xx 이고 호스트의 / 도 열리지 않으면 true', async () => {
  const mk = map => async url => { const s = map[new URL(url).pathname] ?? 200; return {ok: s < 300, status: s, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'} }
  assert.equal(await hostBlocked('https://www.instiz.net/name/49861851', 'HTTP 403', {fetchImpl: mk({'/': 403, '/name/49861851': 403})}), true)
  assert.equal(await hostBlocked('https://example.com/gone', 'HTTP 404', {fetchImpl: mk({'/gone': 404})}), false)
  assert.equal(await hostBlocked('https://example.com/slow', '타임아웃', {fetchImpl: mk({'/': 403})}), false)
})

// www.plansponsor.com 은 2026-10-21 VERIFIED 였던 글과 홈(/)을 2026-10-24 에 모두 Location 없는 307(server: Sucuri/Cloudproxy)로 줬다.
test('hostBlocked: 원글이 3xx 이고 호스트의 / 도 3xx 면 true, / 가 열리거나 다른 이유로 실패하면 false', async () => {
  const mk = map => async url => { const s = map[new URL(url).pathname] ?? 200; return {ok: s < 300, status: s, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'} }
  const url = 'https://www.plansponsor.com/workers-need-an-intervention/'
  assert.equal(await hostBlocked(url, 'HTTP 307', {fetchImpl: mk({'/': 307})}), true)
  assert.equal(await hostBlocked(url, 'HTTP 307', {fetchImpl: mk({'/': 200})}), false)
  assert.equal(await hostBlocked(url, 'HTTP 307', {fetchImpl: mk({'/': 404})}), false)
})

// strathprints.strath.ac.uk 는 2026-10-18 VERIFIED 였던 id/eprint/36504 를 2026-10-20 에 타임아웃으로 줬고(fetch 의 TimeoutError, 연결 단계의 UND_ERR_CONNECT_TIMEOUT 두 꼴), 홈(/)도 연결 타임아웃이었다.
test('hostBlocked: 원글이 타임아웃이고 호스트의 / 도 타임아웃이면 true, / 가 다른 이유로 실패하면 false', async () => {
  const timeout = () => Object.assign(new Error('The operation was aborted due to timeout'), {name: 'TimeoutError'})
  const connectTimeout = () => Object.assign(new TypeError('fetch failed'), {cause: {code: 'UND_ERR_CONNECT_TIMEOUT'}})
  const dead = () => Object.assign(new TypeError('fetch failed'), {cause: {code: 'ENOTFOUND'}})
  const url = 'https://strathprints.strath.ac.uk/id/eprint/36504'
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: async () => { throw connectTimeout() }}), true)
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: async () => { throw timeout() }}), true)
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: async () => { throw dead() }}), false)
  assert.equal(await hostBlocked(url, 'fetch failed', {fetchImpl: async () => { throw dead() }}), false)
})

test('fetchText: 연결 단계 타임아웃도 사유를 타임아웃으로 준다', async () => {
  const fetchImpl = async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code: 'UND_ERR_CONNECT_TIMEOUT'}}) }
  const page = await fetchText('https://strathprints.strath.ac.uk/id/eprint/36504', {fetchImpl, fallbackImpl: fetchImpl, challengeDelay: 0})
  assert.equal(page.reason, '타임아웃')
})

// 2026-10-20 bicycle-helmet-nonuse F3 의 PMC1730748 은 VERIFIED 다음 실행에서 HTTP 403, 그다음 실행에서 다시 VERIFIED 였다.
// 같은 날 F5 의 mediahub.seoul.go.kr/archives/1179033 은 fetch failed 두 번 뒤 다시 VERIFIED 였다. VERIFIED 기록이 있던 파편이 실패하면 쉬었다가 한 번 더 받는다.
test('recheckText: VERIFIED 기록이 있던 파편이 한 번 실패하면 쉬었다가 다시 받는다', async () => {
  const quote = '헬멧을 쓰지 않는 이유'
  const ok = {ok: true, text: `앞 ${quote} 뒤`}
  const seq = pages => { let i = 0; const calls = []; return {calls, fetch: async url => { calls.push(url); return pages[Math.min(i++, pages.length - 1)] }} }
  const pmc = seq([{ok: false, reason: 'HTTP 403'}, ok])
  const p1 = await recheckText('https://pmc.ncbi.nlm.nih.gov/articles/PMC1730748/', {quote, wasVerified: true, fetchText: pmc.fetch, delay: 0})
  assert.ok(p1.ok && quoteIn(p1.text, quote)); assert.equal(pmc.calls.length, 2)
  const hub = seq([{ok: false, reason: 'fetch failed'}, ok])
  assert.ok((await recheckText('https://mediahub.seoul.go.kr/archives/1179033', {quote, wasVerified: true, fetchText: hub.fetch, delay: 0})).ok)
  // 원문이 없는 200 도 한 번 더 받는다
  const nf = seq([{ok: true, text: '다른 본문'}, ok])
  assert.ok(quoteIn((await recheckText('https://example.com/a', {quote, wasVerified: true, fetchText: nf.fetch, delay: 0})).text, quote))
  // 두 번 모두 실패하면 두 번째 결과로 판정한다
  const gone = seq([{ok: false, reason: 'HTTP 404'}, {ok: false, reason: 'HTTP 410'}])
  assert.equal((await recheckText('https://example.com/gone', {quote, wasVerified: true, fetchText: gone.fetch, delay: 0})).reason, 'HTTP 410')
  // 처음 보는 파편과 첫 응답이 맞은 파편은 다시 받지 않는다
  const first = seq([{ok: false, reason: 'HTTP 403'}, ok])
  assert.equal((await recheckText('https://example.com/new', {quote, wasVerified: false, fetchText: first.fetch, delay: 0})).ok, false); assert.equal(first.calls.length, 1)
  const once = seq([ok, ok])
  await recheckText('https://example.com/ok', {quote, wasVerified: true, fetchText: once.fetch, delay: 0}); assert.equal(once.calls.length, 1)
})

// scholarworks.umass.edu 는 2026-10-21 같은 글을 타임아웃과 'fetch failed' 로 번갈아 줬고, 'fetch failed' 의 원인을 기록하지 않아 분류를 고칠 수 없었다.
test('fetchText 는 fetch failed 의 원인 코드를 reason 에 붙인다', async () => {
  const fetchImpl = async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code: 'UND_ERR_SOCKET'}}) }
  const page = await fetchText('https://example.org/a', {fetchImpl, fallbackImpl: fetchImpl})
  assert.equal(page.reason, 'fetch failed (UND_ERR_SOCKET)')
})

// 이슈 #6: start.umd.edu, scholarworks.iu.edu 는 글과 / 모두 SELF_SIGNED_CERT_IN_CHAIN, archive.carla.umn.edu 는 UNABLE_TO_GET_ISSUER_CERT_LOCALLY,
// abs.gov.au 는 글과 / 모두 503, www150.statcan.gc.ca 는 글과 / 모두 점검 페이지였다(2026-10-21).
test('hostBlocked: TLS 실패, 5xx, 점검 페이지도 / 가 같은 종류로 실패하면 true', async () => {
  const tls = code => async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code}}) }
  const status = s => async () => ({ok: s < 300, status: s, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'})
  const page = body => async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body})
  const maint = page('<html><title>Statistics Canada - website is currently unavailable</title></html>')
  assert.equal(await hostBlocked('https://start.umd.edu/publication/x', 'fetch failed (SELF_SIGNED_CERT_IN_CHAIN)', {fetchImpl: tls('SELF_SIGNED_CERT_IN_CHAIN')}), true)
  assert.equal(await hostBlocked('https://archive.carla.umn.edu/speechacts/refusals/tt.html', 'fetch failed (UNABLE_TO_GET_ISSUER_CERT_LOCALLY)', {fetchImpl: tls('UNABLE_TO_GET_ISSUER_CERT_LOCALLY')}), true)
  assert.equal(await hostBlocked('https://www.abs.gov.au/articles/x', 'HTTP 503', {fetchImpl: status(503)}), true)
  assert.equal(await hostBlocked('https://www150.statcan.gc.ca/n1/x', '점검 페이지', {fetchImpl: maint}), true)
  assert.equal(await hostBlocked('https://www.abs.gov.au/articles/x', 'HTTP 503', {fetchImpl: status(200)}), false)
  assert.equal(await hostBlocked('https://start.umd.edu/publication/x', 'fetch failed (SELF_SIGNED_CERT_IN_CHAIN)', {fetchImpl: status(503)}), false)
  assert.equal(await hostBlocked('https://www150.statcan.gc.ca/n1/x', '점검 페이지', {fetchImpl: page('<html>ok</html>')}), false)
  assert.equal(await hostBlocked('https://example.com/x', 'fetch failed (ECONNRESET)', {fetchImpl: status(200)}), false)
})

// futurechosun.com 은 2026-10-21 VERIFIED 였던 archives/119175 와 / 를 2026-10-24 에 모두 UND_ERR_SOCKET 으로 줬고,
// www.82cook.com 은 글과 / 모두 ECONNRESET 이었다(2026-10-24). 프록시가 호스트로 가는 연결을 끊은 것이다.
test('hostBlocked: 소켓 오류(UND_ERR_SOCKET, ECONNRESET)도 / 가 소켓 오류면 true', async () => {
  const sock = code => async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code}}) }
  const ok = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'})
  assert.equal(await hostBlocked('https://futurechosun.com/archives/119175', 'fetch failed (UND_ERR_SOCKET)', {fetchImpl: sock('UND_ERR_SOCKET')}), true)
  assert.equal(await hostBlocked('https://www.82cook.com/entiz/read.php?bn=15&num=1572696', 'fetch failed (ECONNRESET)', {fetchImpl: sock('ECONNRESET')}), true)
  assert.equal(await hostBlocked('https://futurechosun.com/archives/119175', 'fetch failed (UND_ERR_SOCKET)', {fetchImpl: sock('ECONNRESET')}), true)
  assert.equal(await hostBlocked('https://futurechosun.com/archives/119175', 'fetch failed (UND_ERR_SOCKET)', {fetchImpl: ok}), false)
  assert.equal(await hostBlocked('https://futurechosun.com/archives/119175', 'fetch failed (UND_ERR_SOCKET)', {fetchImpl: sock('ENOTFOUND')}), false)
})
test('extractText: JSON-LD 의 articleBody 를 본문으로 넣는다', () => {
  // ctvnews.ca(Arc): 본문이 HTML 에 없고 ld+json 의 articleBody 에만 있다(2026-10-23)
  const ld = JSON.stringify({'@type': 'NewsArticle', articleBody: 'While 40 per cent of children think they’re getting more'})
  const t = extractText(`<html><head><script type="application/ld+json">${ld}</script><script>var x="가짜"</script></head><body><p>메뉴</p></body></html>`, 'text/html')
  assert.ok(quoteIn(t, 'While 40 per cent of children think they’re getting more'))
  assert.ok(!t.includes('가짜'))
  const graph = JSON.stringify({'@graph': [{'@type': 'WebPage'}, {'@type': 'Article', articleBody: '그래프 안 본문'}]})
  assert.ok(quoteIn(extractText(`<html><script type="application/ld+json">${graph}</script><script type="application/ld+json">{깨진</script></html>`, 'text/html'), '그래프 안 본문'))
})

// pred.uni-regensburg.de 는 2026-10-27 eprint/20599 를 ECONNRESET 으로 줬고 / 는 연결 타임아웃이었다(curl 은 / 에서 Connection reset).
// 같은 호스트가 실행마다 소켓 오류와 타임아웃을 번갈아 준다. 둘 다 연결 단계 실패로 묶는다.
test('hostBlocked: 소켓 오류와 타임아웃은 같은 연결 실패로 본다', async () => {
  const fail = code => async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code}}) }
  const url = 'https://pred.uni-regensburg.de/id/eprint/20599/'
  assert.equal(await hostBlocked(url, 'fetch failed (ECONNRESET)', {fetchImpl: fail('UND_ERR_CONNECT_TIMEOUT')}), true)
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: fail('ECONNRESET')}), true)
  assert.equal(await hostBlocked(url, 'fetch failed (ECONNRESET)', {fetchImpl: fail('ENOTFOUND')}), false)
})

// pubmed.ncbi.nlm.nih.gov 는 2026-11-03 VERIFIED 였던 11204896 에 HTTP 429 를, 12873078 에 203 과 본문 "Too Many Requests" 를 줬다. 홈(/)은 200 이었다.
test('fetchText: 2xx 로 온 "Too Many Requests" 본문은 요청 제한으로 본다 (PubMed 203)', async () => {
  const fetchImpl = async () => ({ok: true, status: 203, headers: new Map([['content-type', 'text/html']]), text: async () => 'Too Many Requests'})
  const page = await fetchText('https://pubmed.ncbi.nlm.nih.gov/12873078/', {fetchImpl, fallbackImpl: fetchImpl, quote: 'Nearly a third', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.equal(page.reason, '요청 제한')
})
test('judge: 요청 제한(HTTP 429, 요청 제한)이면 VERIFIED 기록이 있어도 소멸 표시를 요구하지 않는다', () => {
  const rec = {first: '2026-10-31', last: '2026-11-01', result: 'VERIFIED', lastVerified: '2026-11-01'}
  const f = {unverified: false, vanished: null}
  assert.ok(isRateLimited('HTTP 429') && isRateLimited('요청 제한') && !isRateLimited('HTTP 404'))
  const j = judge(f, 'UNREACHABLE', rec, {rateLimited: true})
  assert.equal(j.exit, 0)
  assert.match(j.note, /요청 제한/)
  assert.equal(judge(f, 'UNREACHABLE', undefined, {rateLimited: true}).exit, 1)
})
// 같은 날 pubmed 40398335 와 25907375 는 203 과 "Cookies must be enabled ... reload this page to continue" 페이지를 줬다. 홈(/)은 200 이었다.
test('fetchText: PubMed 의 쿠키 확인 페이지는 요청 제한으로 본다', async () => {
  const body = '<!doctype html><html lang="en"><head><title>pubmed.ncbi.nlm.nih.gov</title></head><body><h1>Cookies must be enabled</h1><p>Enable cookies for pubmed.ncbi.nlm.nih.gov and reload this page to continue.</p></body></html>'
  const fetchImpl = async () => ({ok: true, status: 203, headers: new Map([['content-type', 'text/html']]), text: async () => body})
  const page = await fetchText('https://pubmed.ncbi.nlm.nih.gov/40398335/', {fetchImpl, fallbackImpl: fetchImpl, quote: 'stop/go dilemma', challengeDelay: 0})
  assert.equal(page.reason, '요청 제한')
})

// sgsg.hankyung.com 은 2026-10-23 VERIFIED 였던 article/2024040520191 에 2026-11-07 403 과 Cloudflare "Just a moment..." 를 줬고 홈은 200 이었다.
test('fetchText: 4xx 로 온 봇 확인 페이지도 봇 확인 페이지로 본다', async () => {
  const challenge = '<!DOCTYPE html><html><head><title>Just a moment...</title></head><body>x</body></html>'
  const fetchImpl = async () => ({ok: false, status: 403, headers: new Map([['content-type', 'text/html']]), text: async () => challenge})
  const page = await fetchText('https://sgsg.hankyung.com/article/2024040520191', {fetchImpl, fallbackImpl: fetchImpl, quote: 'x', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.match(page.reason, /봇 확인/)
})
test('judge: VERIFIED 였던 파편이 봇 확인 페이지만 받으면 소멸로 보지 않는다', () => {
  const rec = {first: '2026-10-15', last: '2026-10-23', result: 'VERIFIED', lastVerified: '2026-10-23'}
  const f = {unverified: false, vanished: null}
  const j = judge(f, 'UNREACHABLE', rec, {challenged: true})
  assert.equal(j.exit, 0)
  assert.match(j.note, /봇 확인/)
  assert.equal(judge(f, 'UNREACHABLE', rec, {challenged: false}).exit, 1)
})

// www.gov.scot 은 2026-11-17 VERIFIED 였던 ventilation 연구 글과 / 를 2026-11-18 에 x-amzn-waf-action: challenge 헤더와 함께
// AWS WAF 의 JavaScript 확인 페이지(202)로 줬다. 원문이 없는 글이 아니라 봇 확인 페이지다.
test('fetchText: AWS WAF 확인 페이지는 봇 확인 페이지다', async () => {
  const body = '<!DOCTYPE html><html><head><title></title><script src="https://b89eb34fdb9a.6b3632c8.us-east-1.token.awswaf.com/b89eb34fdb9a/c739fa3c312f/94b04516f256/challenge.js"></script></head><body><div id="challenge-container"></div><script>AwsWafIntegration.saveReferrer();</script><noscript>In order to continue, we need to verify that you\'re not a robot.</noscript></body></html>'
  const waf = async () => ({ok: true, status: 202, headers: new Map([['content-type', 'text/html; charset=UTF-8']]), text: async () => body})
  const page = await fetchText('https://www.gov.scot/publications/x/pages/5/', {quote: 'heat loss', fetchImpl: waf, fallbackImpl: waf, challengeDelay: 0})
  assert.deepEqual(page, {ok: false, reason: '봇 확인 페이지'})
})

// ditoday.com 은 2026-11-12 VERIFIED 였던 글을 2026-12-08 에 200 과 767바이트의 slowAES 쿠키 확인 페이지
// (cupid.js, toNumbers 로 쿠키를 만들고 새로고침)로 줬다. 원문이 없는 글이 아니라 봇 확인 페이지다.
test('fetchText: slowAES 쿠키 확인 페이지는 봇 확인 페이지다', async () => {
  const body = '<html><body><script type="text/javascript" src="/cupid.js" ></script><script>function toNumbers(d){var e=[];d.replace(/(..)/g,function(d){e.push(parseInt(d,16))});return e}var a=toNumbers("2b06bfd0a54cde599b6d9fa6f94158c1");document.cookie="CUPID="+toHex(slowAES.decrypt(c,2,a,b))+"; path=/";location.href="https://ditoday.com/?p=14673&ckattempt=1";</script></body></html>'
  const cupid = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body})
  const page = await fetchText('https://ditoday.com/?p=14673', {quote: '마음의 안정', fetchImpl: cupid, fallbackImpl: cupid, challengeDelay: 0})
  assert.deepEqual(page, {ok: false, reason: '봇 확인 페이지'})
})

// www.statcan.gc.ca/pub/71-542-x/... 는 2026-11-19 에 301 로 www150.statcan.gc.ca 로 갔고 그 글과 www150 의 / 가 모두 403 이었다.
// 원래 호스트 www.statcan.gc.ca 의 / 는 200 이라 리다이렉트된 호스트의 / 로 판정해야 한다.
test('hostBlocked: 리다이렉트된 호스트의 / 도 막혔으면 true', async () => {
  const mk = map => async url => { const u = new URL(url); const s = map[u.host + u.pathname] ?? 200; return {ok: s < 300, status: s, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>'} }
  const url = 'https://www.statcan.gc.ca/pub/71-542-x/2009001/summary-sommaire-eng.htm'
  const finalUrl = 'https://www150.statcan.gc.ca/n1/pub/71-542-x/2009001/summary-sommaire-eng.htm'
  assert.equal(await hostBlocked(url, 'HTTP 403', {fetchImpl: mk({'www150.statcan.gc.ca/': 403}), finalUrl}), true)
  assert.equal(await hostBlocked(url, 'HTTP 403', {fetchImpl: mk({}), finalUrl}), false)
  assert.equal(await hostBlocked(url, 'HTTP 403', {fetchImpl: mk({'www150.statcan.gc.ca/': 403})}), false)
})

// gutenberg.net.au 는 2026-11-20 에 VERIFIED 였던 ebooks05/0500961h.html 을 요청마다 번갈아 492KB 본문과
// 5초 뒤 새로고침하는 "One moment, please..." 확인 페이지(12KB)로 줬다. 원문이 없는 글이 아니라 봇 확인 페이지다.
test('fetchText: "One moment, please..." 새로고침 페이지는 봇 확인 페이지다', async () => {
  const body = '<!DOCTYPE html><html lang="en"><head><meta charset="utf8"><script>setTimeout(function(){window.location.reload();}, 5000);</script><title>One moment, please...</title></head><body>Please wait while your request is being verified...</body></html>'
  const f = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => body})
  assert.deepEqual(await fetchText('https://gutenberg.net.au/ebooks05/0500961h.html', {quote: 'x', fetchImpl: f, fallbackImpl: f, challengeDelay: 0}), {ok: false, reason: '봇 확인 페이지'})
})
test('fetchText: 봇 확인 페이지와 429 가 섞여 와도 node:https 로 한 번 더 받는다 (Springer)', async () => {
  // link.springer.com/article/10.1007/s11031-020-09839-1: fetch 는 UA 마다 Client Challenge 와 429 를 섞어 주고 https.get 의 curl UA 는 본문을 준다(2026-11-21)
  let n = 0
  const fetchImpl = async () => n++ % 3 === 2
    ? {ok: false, status: 429, headers: new Map(), text: async () => ''}
    : {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html><head><title>Client Challenge</title></head></html>'}
  const fallbackImpl = async () => ({ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>hence augmenting fear of blushing</html>'})
  const page = await fetchText('https://link.springer.com/article/10.1007/s11031-020-09839-1', {fetchImpl, fallbackImpl, quote: 'hence augmenting fear of blushing', challengeDelay: 0})
  assert.ok(page.ok && quoteIn(page.text, 'hence augmenting fear of blushing'))
})
test('fetchText: 봇 확인 페이지를 한 번이라도 받았고 원문이 끝내 없으면 NOT_FOUND 가 아니라 봇 확인 페이지다', async () => {
  // 같은 글에 fetch 의 curl UA 가 idp.springer.com 리다이렉트를 거쳐 원문 없는 200 을, https.get 이 429 를 받았다(2026-11-21)
  let n = 0
  const fetchImpl = async () => n++ % 3 === 2
    ? {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>cookies</html>'}
    : {ok: true, status: 200, headers: new Map([['content-type', 'text/html']]), text: async () => '<html><head><title>Client Challenge</title></head></html>'}
  const fallbackImpl = async () => ({ok: false, status: 429, headers: new Map(), text: async () => ''})
  const page = await fetchText('https://link.springer.com/article/10.1007/s11031-020-09839-1', {fetchImpl, fallbackImpl, quote: 'hence augmenting fear of blushing', challengeDelay: 0})
  assert.equal(page.ok, false)
  assert.equal(page.reason, '봇 확인 페이지')
})

test('extractText: JSON 응답은 문자열 값을 풀어 줄바꿈 이스케이프를 넘는 원문을 찾는다', () => {
  // tile.loc.gov 의 text-services 는 OCR 전문을 JSON 문자열의 full_text 에 \n 이스케이프로 준다(2026-11-28).
  const body = '{"a.xml":{"full_text":"the church and put them on\\nand again to take them off after church. We had to save shoe\\nleather and bare feet"}}'
  const t = extractText(body, 'application/json')
  assert.ok(quoteIn(t, 'and again to take them off after church. We had to save shoe leather and bare feet'))
  assert.equal(extractText('{깨진 json', 'application/json'), '{깨진 json')
})

// 2026-11-29 apologizing-for-messy-home [^1] 의 gutenberg.pglaf.org/9/6/963/963-0.txt 는 본문을 받다가 타임아웃이었고 미러의 / 는 열렸다.
// 같은 날 같은 글의 다른 판 www.gutenberg.org/ebooks/963 과 그 호스트의 / 는 503 이었다. 글이 아니라 Gutenberg 전체 장애다.
test('hostBlocked: Gutenberg 미러가 실패하고 같은 글의 www.gutenberg.org 판도 4xx 아닌 이유로 실패하면 true', async () => {
  const timeout = () => Object.assign(new Error('The operation was aborted due to timeout'), {name: 'TimeoutError'})
  const mk = map => async url => {
    const u = new URL(url), s = map[u.host + u.pathname] ?? 200
    if (s === 'timeout') throw timeout()
    return {ok: s < 300, status: s, headers: new Map([['content-type', 'text/html']]), text: async () => '<html>x</html>', arrayBuffer: async () => new TextEncoder().encode('<html>x</html>').buffer}
  }
  const url = 'https://gutenberg.pglaf.org/9/6/963/963-0.txt'
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: mk({'www.gutenberg.org/ebooks/963': 503})}), true)
  assert.equal(await hostBlocked('https://aleph.gutenberg.org/9/6/963/963-0.txt', '타임아웃', {fetchImpl: mk({'www.gutenberg.org/ebooks/963': 'timeout'})}), true)
  // 다른 판이 열리거나 404 면 글이 사라졌을 수 있으므로 막힘으로 보지 않는다
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: mk({})}), false)
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: mk({'www.gutenberg.org/ebooks/963': 404})}), false)
  // Gutenberg 가 아닌 호스트에는 쓰지 않는다
  assert.equal(await hostBlocked('https://example.com/9/6/963/963-0.txt', '타임아웃', {fetchImpl: mk({'www.gutenberg.org/ebooks/963': 503})}), false)
})
test('httpsFetch: 쿠키를 들고 리다이렉트를 따르고, 다른 곳에 닿았으면 원래 URL 을 쿠키와 함께 한 번 더 받는다 (fadedpage)', async () => {
  const {EventEmitter} = await import('node:events')
  const seen = []
  const get = (url, {headers}, cb) => {
    seen.push([url, headers.cookie ?? ''])
    const res = new EventEmitter()
    const u = new URL(url), sess = (headers.cookie ?? '').includes('PHPSESSID=s1')
    if (u.pathname === '/link.php' && !sess) Object.assign(res, {statusCode: 302, headers: {location: 'showbook.php?pid=1', 'set-cookie': ['PHPSESSID=s1; path=/']}})
    else if (u.pathname === '/link.php') Object.assign(res, {statusCode: 302, headers: {location: '/books/1/html.php'}})
    else if (u.pathname === '/books/1/html.php' && sess) Object.assign(res, {statusCode: 200, headers: {'content-type': 'text/html'}, body: '<p>say something about it</p>'})
    else Object.assign(res, {statusCode: 200, headers: {'content-type': 'text/html'}, body: '<p>책 소개</p>'})
    res.resume = () => {}
    setImmediate(() => { cb(res); if (res.body) res.emit('data', Buffer.from(res.body)); res.emit('end') })
    const req = new EventEmitter(); return req
  }
  const r = await httpsFetch('https://www.fadedpage.com/link.php?file=1.html', {headers: {'user-agent': 'curl/8.5.0'}, get})
  assert.ok((await r.text()).includes('say something about it'))
  assert.equal(seen[1][1], 'PHPSESSID=s1')
})

test('extractText: 여는 태그와 닫는 태그의 대소문자가 다른 script 뒤의 본문도 뽑는다', () => {
  // cdc.gov/pcd/issues/2009/oct/08_0229.htm: '<SCRIPT LANGUAGE="JavaScript">' 를 '</script>' 로 닫아 그 뒤 본문 7만 바이트가 빠졌다(2026-12-06)
  const t = extractText('<html><body><p>앞</p><SCRIPT LANGUAGE="JavaScript">\n<!-- Begin\nvar x="가짜"\n//  End -->\n</script>E-mail<p>Overreporting of height</p><Style>p{}</STYLE><p>끝</p></body></html>', 'text/html')
  assert.ok(quoteIn(t, '앞 E-mail Overreporting of height'))
  assert.ok(quoteIn(t, '끝'))
  assert.ok(!t.includes('가짜') && !t.includes('p{}'))
})

// www.repository.cam.ac.uk 는 2026-12-08 handle/1810/255342 를 301 뒤 타임아웃으로 줬고(curl -L 은 503) / 는 503 이었다. 같은 날 다른 세션에서는 VERIFIED.
// 같은 호스트가 글에는 타임아웃, 홈에는 5xx 를 준다. 둘 다 호스트가 응답하지 못하는 장애로 묶는다.
test('hostBlocked: 타임아웃과 5xx 는 같은 호스트 장애로 본다', async () => {
  const status = code => async () => ({ok: false, status: code, headers: new Map([['content-type', 'text/html']]), text: async () => ''})
  const timeout = async () => { throw Object.assign(new TypeError('fetch failed'), {cause: {code: 'UND_ERR_CONNECT_TIMEOUT'}}) }
  const url = 'https://www.repository.cam.ac.uk/handle/1810/255342'
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: status(503)}), true)
  assert.equal(await hostBlocked(url, 'HTTP 503', {fetchImpl: timeout}), true)
  assert.equal(await hostBlocked(url, '타임아웃', {fetchImpl: status(404)}), false)
})

test('extractText: application/octet-stream 으로 온 평문을 본문으로 본다', () => {
  // fadedpage.com 의 link.php?file=<id>.txt 는 책 전문을 application/octet-stream 으로 준다(2026-12-09).
  assert.ok(quoteIn(extractText('You know--if you\'ve ever picked the scab\r\nof a sore place.', 'application/octet-stream'), 'picked the scab of a sore place'))
  assert.equal(extractText('%PDF-1.4\u0000\u0001\u0002binary', 'application/octet-stream'), null)
})

// 2026-12-11 habitual-swearing [^1] 의 korea.kr/briefing/pressReleaseView.do?newsId=155711920 은 같은 날 VERIFIED 뒤
// 한 실행에서 두 번 모두 타임아웃이었고 바로 다음 실행에서 다시 VERIFIED 였다. 연결 실패(타임아웃, 소켓 오류)가 두 번이면 더 쉬고 한 번 더 받는다.
test('recheckText: 연결 실패가 두 번이면 길게 쉬고 세 번째로 받는다', async () => {
  const quote = '청소년의 73.4%가 매일 욕설을 사용하며'
  const ok = {ok: true, text: `앞 ${quote} 뒤`}
  const seq = pages => { let i = 0; const calls = []; return {calls, fetch: async url => { calls.push(url); return pages[Math.min(i++, pages.length - 1)] }} }
  const kr = seq([{ok: false, reason: '타임아웃'}, {ok: false, reason: '타임아웃'}, ok])
  const p = await recheckText('https://www.korea.kr/briefing/pressReleaseView.do?newsId=155711920', {quote, wasVerified: true, fetchText: kr.fetch, delay: 0})
  assert.ok(p.ok && quoteIn(p.text, quote)); assert.equal(kr.calls.length, 3)
  const sock = seq([{ok: false, reason: 'fetch failed (ECONNRESET)'}, {ok: false, reason: '타임아웃'}, ok])
  assert.ok((await recheckText('https://example.com/s', {quote, wasVerified: true, fetchText: sock.fetch, delay: 0})).ok)
  // 4xx 는 세 번째로 받지 않는다
  const gone = seq([{ok: false, reason: 'HTTP 404'}, {ok: false, reason: 'HTTP 404'}, ok])
  await recheckText('https://example.com/g', {quote, wasVerified: true, fetchText: gone.fetch, delay: 0}); assert.equal(gone.calls.length, 2)
})

// 2026-12-21 checking-work-messages-on-vacation [^2] mediahub.seoul.go.kr/archives/2019128 은 2026-11-15 VERIFIED 였는데,
// 이 환경의 네트워크 승인 목록에 없던 날 프록시가 CONNECT 에 403 을 주자 fetch failed 만 남아 소멸로 바꾸라고 출력했다.
// Node fetch 는 이때 cause.code 0, cause.message 'Request was cancelled.' 를 준다(www.clien.net 으로 재현).
const proxyRejected = () => Object.assign(new TypeError('fetch failed'), {cause: Object.assign(new Error('Request was cancelled.'), {code: 0})})

test('fetchText: 프록시가 거절하면 사유를 프록시 거절로 주고 다른 UA 로 다시 받지 않는다', async () => {
  let calls = 0
  const fetchImpl = async () => { calls++; throw proxyRejected() }
  const page = await fetchText('https://mediahub.seoul.go.kr/archives/2019128', {fetchImpl, fallbackImpl: fetchImpl, quote: '휴가지', challengeDelay: 0})
  assert.equal(page.reason, '프록시 거절')
  assert.equal(calls, 1)
})

test('hostBlocked: 프록시 거절이면 / 를 받지 않고 true', async () => {
  const fetchImpl = async () => { throw new Error('/ 를 받으면 안 된다') }
  assert.equal(await hostBlocked('https://www.clien.net/service/board/park/17958085', '프록시 거절', {fetchImpl}), true)
})

test('recheckText: 프록시 거절이면 쉬었다가 다시 받지 않는다', async () => {
  let calls = 0
  const get = async () => { calls++; return {ok: false, reason: '프록시 거절'} }
  const page = await recheckText('https://mediahub.seoul.go.kr/archives/2019128', {quote: '휴가지', wasVerified: true, fetchText: get, delay: 60000})
  assert.equal(page.reason, '프록시 거절')
  assert.equal(calls, 1)
})
