import { describe, expect, it } from 'vitest'
import { assert, noop } from '../../../src/index'

function capture(fn: () => unknown): unknown {
  try {
    fn()
  }
  catch (error) {
    return error
  }
  return 'did not throw'
}

function check(condition: boolean, message: string): string {
  assert(condition, message)
  return 'passed'
}

describe('assert', () => {
  it('returns undefined and does not throw when the condition is true', () => {
    const condition: boolean = 1 + 1 === 2
    expect(assert(condition, 'never shown')).toBeUndefined()
    expect(check(true, 'never shown')).toBe('passed')
  })

  it('throws an Error carrying exactly the given message when the condition is false', () => {
    const error = capture(() => check(false, 'value must be positive'))
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).toBe('value must be positive')
  })

  it('keeps an empty message empty', () => {
    const error = capture(() => check(false, ''))
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).toBe('')
  })

  it('does not alter the message text', () => {
    const message = '  Multi\nline: 100% {0} — "quoted"  '
    const error = capture(() => check(false, message))
    expect(error).toBeInstanceOf(Error)
    expect((error as Error).message).toBe(message)
  })

  it('does not use the message when the condition holds', () => {
    expect(capture(() => check(true, 'boom'))).toBe('did not throw')
  })

  it('decides each call on its own condition, whatever came before', () => {
    const first = capture(() => check(false, 'first failure'))
    expect((first as Error).message).toBe('first failure')

    expect(check(true, 'first failure')).toBe('passed')

    const second = capture(() => check(false, 'second failure'))
    expect(second).toBeInstanceOf(Error)
    expect((second as Error).message).toBe('second failure')

    const repeated = capture(() => check(false, 'second failure'))
    expect(repeated).toBeInstanceOf(Error)
    expect((repeated as Error).message).toBe('second failure')

    expect(check(true, 'unused')).toBe('passed')
  })

  it('follows the evaluated condition on each side of a comparison', () => {
    const limit = 3
    const outcomes = [2, 3, 4].map((value) => {
      const result = capture(() => check(value <= limit, `${value} exceeds ${limit}`))
      return result instanceof Error ? result.message : result
    })
    expect(outcomes).toEqual(['did not throw', 'did not throw', '4 exceeds 3'])
  })
})

describe('noop', () => {
  it('returns undefined', () => {
    expect(noop()).toBeUndefined()
  })

  it('does not throw and returns undefined on every repeated call', () => {
    const results: unknown[] = []
    const outcomes: unknown[] = []
    for (let i = 0; i < 3; i++)
      outcomes.push(capture(() => results.push(noop())))
    expect(outcomes).toEqual(['did not throw', 'did not throw', 'did not throw'])
    expect(results).toEqual([undefined, undefined, undefined])
  })

  it('can be used as a callback that leaves its input untouched', () => {
    const items = [1, 2, 3]
    expect(items.map(noop)).toEqual([undefined, undefined, undefined])
    expect(items).toEqual([1, 2, 3])
    expect(capture(() => items.forEach(noop))).toBe('did not throw')
  })

  it('resolves a promise chain to undefined when used as a handler', async () => {
    await expect(Promise.resolve('value').then(noop)).resolves.toBeUndefined()
    await expect(Promise.reject(new Error('ignored')).catch(noop)).resolves.toBeUndefined()
  })
})
