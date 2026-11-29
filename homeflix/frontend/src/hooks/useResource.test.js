import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import useResource from '@/hooks/useResource'

/** Promesse que le test résout ou rejette quand il le décide. */
function deferred() {
  let resolve
  let reject
  const promise = new Promise((ok, ko) => {
    resolve = ok
    reject = ko
  })
  return { promise, resolve, reject }
}

const render = (fetcher, options) =>
  renderHook(({ source }) => useResource(source, options), { initialProps: { source: fetcher } })

describe('useResource', () => {
  it('charge la donnée au montage', async () => {
    const { result } = render(vi.fn().mockResolvedValue('un'))
    expect(result.current).toMatchObject({ data: null, error: null, loading: true })
    await waitFor(() => expect(result.current).toMatchObject({ data: 'un', error: null, loading: false }))
  })

  it('signale l’échec, puis réessaie', async () => {
    const failure = new Error('panne')
    const fetcher = vi.fn().mockRejectedValueOnce(failure).mockResolvedValue('un')
    const { result } = render(fetcher)
    await waitFor(() => expect(result.current.error).toBe(failure))
    await act(() => result.current.reload())
    expect(result.current).toMatchObject({ data: 'un', error: null, loading: false })
  })

  it('ignore une annulation', async () => {
    const aborted = Object.assign(new Error('annulé'), { name: 'AbortError' })
    const fetcher = vi.fn().mockRejectedValue(aborted)
    const { result } = render(fetcher)
    await act(async () => {})
    expect(result.current.error).toBeNull()
  })

  it('ne laisse pas une réponse périmée remplacer la dernière', async () => {
    const first = deferred()
    const second = deferred()
    const { result, rerender } = render(() => first.promise)
    rerender({ source: () => second.promise })
    await act(async () => second.resolve('deux'))
    await act(async () => first.resolve('un'))
    expect(result.current.data).toBe('deux')
  })

  it.each([
    [true, 'un'],
    [false, null],
  ])('keepData à %s : donnée affichée pendant le chargement suivant', async (keepData, shown) => {
    const next = deferred()
    const { result, rerender } = render(vi.fn().mockResolvedValue('un'), { keepData })
    await waitFor(() => expect(result.current.data).toBe('un'))
    rerender({ source: () => next.promise })
    expect(result.current).toMatchObject({ data: shown, loading: true })
    await act(async () => next.resolve('deux'))
    expect(result.current).toMatchObject({ data: 'deux', loading: false })
  })

  it('refresh relit sans signaler de chargement, setData modifie sans recharger', async () => {
    const next = deferred()
    const fetcher = vi.fn().mockResolvedValueOnce(['un']).mockReturnValue(next.promise)
    const { result } = render(fetcher, { initialData: [] })
    await waitFor(() => expect(result.current.data).toEqual(['un']))
    act(() => result.current.setData((list) => [...list, 'deux']))
    expect(result.current.data).toEqual(['un', 'deux'])
    act(() => {
      result.current.refresh()
    })
    expect(result.current).toMatchObject({ data: ['un', 'deux'], loading: false })
    await act(async () => next.resolve(['trois']))
    expect(result.current.data).toEqual(['trois'])
    expect(fetcher).toHaveBeenCalledTimes(2)
  })
})
