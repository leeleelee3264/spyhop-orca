// Talks to the Spyhop board that already runs on this Mac (127.0.0.1:47613).
// Spyhop finds and summarizes the sessions; this worker only passes its state to the panel
// and forwards the few actions the panel offers to the board's own endpoints.
import type { OrcaWorkerApi } from 'orca/worker'
import { readFileSync } from 'node:fs'
import { execFile } from 'node:child_process'

const BOARD = 'http://127.0.0.1:47613'
const TOKEN_FILE = '/tmp/progress-board/token' // the board's key for POST requests

function key(): string {
  return readFileSync(TOKEN_FILE, 'utf8').trim()
}

async function post(path: string, body: string): Promise<string> {
  const res = await fetch(`${BOARD}${path}?k=${encodeURIComponent(key())}`, { method: 'POST', body })
  const text = await res.text()
  if (!res.ok) throw Object.assign(new Error(text || `board answered ${res.status}`), { code: 'board_error' })
  return text
}

export default function activate(orca: OrcaWorkerApi): void {
  orca.panels.handle('spyhop.state', async () => {
    try {
      const res = await fetch(`${BOARD}/state.json`, { cache: 'no-store' })
      if (!res.ok) return { error: `Spyhop answered ${res.status}` }
      return { state: await res.json() }
    } catch {
      return { error: 'offline' }
    }
  })

  // 요약 모델 목록: 이 맥에서 쓸 수 있는 것만 보드가 알려 준다
  orca.panels.handle('spyhop.getConfig', async () => {
    const res = await fetch(`${BOARD}/config`, { cache: 'no-store' })
    return await res.json()
  })

  // Sort and grouping are the board's own settings, so the app board changes with them.
  // tab_order: 상세 창 탭 순서. 카드마다가 아니라 전체 한 벌이라 앱 보드와 같이 바뀐다
  orca.panels.handle('spyhop.config', async (input: { group_by?: string; sort?: string; summarizer?: string; tab_order?: string[]; detail_view?: string }) => {
    const req: Record<string, string | string[]> = {}
    if (input.group_by) req.group_by = input.group_by
    if (input.sort) req.sort = input.sort
    if (input.summarizer) req.summarizer = input.summarizer
    if (Array.isArray(input.tab_order)) req.tab_order = input.tab_order
    if (input.detail_view) req.detail_view = input.detail_view
    return { ok: (await post('/config', JSON.stringify(req))) === 'saved' }
  })

  orca.panels.handle('spyhop.toggle', async (input: { log: string; label: string; done: boolean }) => {
    return { ok: (await post('/toggle', JSON.stringify(input))) === 'ok' }
  })

  // 상세 창 Outputs 한 줄 열기. 보드가 그 세션의 산출물 목록에 있는지 확인하고, 보는 파일은 기본 앱, 나머지는 VS Code 로 연다
  orca.panels.handle('spyhop.open', async (input: { h: string; t: string }) => {
    return { ok: (await post('/open', JSON.stringify({ h: input.h, t: input.t }))) === 'ok' }
  })

  orca.panels.handle('spyhop.close', async (input: { handle: string }) => {
    return { ok: (await post('/close', input.handle)) === 'ok' }
  })

  // 카드를 다른 칸으로 끌어 놓기: 워크스페이스면 그 자리에서 이어 열고, AI 주제면 그 칸에 고정한다(보드의 /move 그대로)
  orca.panels.handle('spyhop.move', async (input: { h: string; wid: string }) => {
    return { result: await post('/move', JSON.stringify(input)) }
  })

  // 새 주제 칸 이름 추천(보드의 /suggest 그대로): 이 세션에 맞는 새 이름과 비슷한 기존 칸
  orca.panels.handle('spyhop.suggest', async (input: { h: string }) => {
    return JSON.parse(await post('/suggest', input.h))
  })

  orca.panels.handle('spyhop.switch', async (input: { handle: string }) => {
    const res = await fetch(`${BOARD}/switch?h=${encodeURIComponent(input.handle)}`)
    const text = await res.text()
    return { ok: res.ok && text !== 'fail', result: text }
  })

  orca.panels.handle('spyhop.copy', async (input: { text: string }) => {
    await new Promise<void>((resolve, reject) => {
      const p = execFile('pbcopy', (err) => (err ? reject(err) : resolve()))
      p.stdin?.end(input.text)
    })
    return { ok: true }
  })
}
