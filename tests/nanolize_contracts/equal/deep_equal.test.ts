import { describe, expect, it } from 'vitest'
import { isDeepEqual } from '../../../src/index'

describe('isDeepEqual with primitives', () => {
  it('returns true for identical primitive values', () => {
    expect(isDeepEqual(1, 1)).toBe(true)
    expect(isDeepEqual(0, 0)).toBe(true)
    expect(isDeepEqual(-1.5, -1.5)).toBe(true)
    expect(isDeepEqual('abc', 'abc')).toBe(true)
    expect(isDeepEqual('', '')).toBe(true)
    expect(isDeepEqual(true, true)).toBe(true)
    expect(isDeepEqual(false, false)).toBe(true)
    expect(isDeepEqual(undefined, undefined)).toBe(true)
    expect(isDeepEqual(null, null)).toBe(true)
    expect(isDeepEqual(10n, 10n)).toBe(true)
  })

  it('returns false for different values of the same primitive type', () => {
    expect(isDeepEqual(1, 2)).toBe(false)
    expect(isDeepEqual(1, 1.0000001)).toBe(false)
    expect(isDeepEqual('abc', 'abd')).toBe(false)
    expect(isDeepEqual('abc', 'ABC')).toBe(false)
    expect(isDeepEqual('', ' ')).toBe(false)
    expect(isDeepEqual(true, false)).toBe(false)
    expect(isDeepEqual(10n, 11n)).toBe(false)
  })

  it('does not coerce between types', () => {
    expect(isDeepEqual(1, '1')).toBe(false)
    expect(isDeepEqual('1', 1)).toBe(false)
    expect(isDeepEqual(0, false)).toBe(false)
    expect(isDeepEqual(1, true)).toBe(false)
    expect(isDeepEqual('', 0)).toBe(false)
    expect(isDeepEqual('', false)).toBe(false)
    expect(isDeepEqual('true', true)).toBe(false)
    expect(isDeepEqual(1, 1n)).toBe(false)
    expect(isDeepEqual(0, null)).toBe(false)
    expect(isDeepEqual('', undefined)).toBe(false)
  })

  it('tells null from undefined', () => {
    expect(isDeepEqual(null, undefined)).toBe(false)
    expect(isDeepEqual(undefined, null)).toBe(false)
  })

  it('treats NaN as equal to NaN and +0 as different from -0', () => {
    expect(isDeepEqual(Number.NaN, Number.NaN)).toBe(true)
    expect(isDeepEqual(Number.NaN, 0)).toBe(false)
    expect(isDeepEqual(0, -0)).toBe(false)
    expect(isDeepEqual(-0, 0)).toBe(false)
    expect(isDeepEqual(-0, -0)).toBe(true)
    expect(isDeepEqual(Number.POSITIVE_INFINITY, Number.POSITIVE_INFINITY)).toBe(true)
    expect(isDeepEqual(Number.POSITIVE_INFINITY, Number.NEGATIVE_INFINITY)).toBe(false)
  })

  it('compares symbols by identity', () => {
    const sym = Symbol('s')
    expect(isDeepEqual(sym, sym)).toBe(true)
    expect(isDeepEqual(Symbol('s'), Symbol('s'))).toBe(false)
  })
})

describe('isDeepEqual with arrays', () => {
  it('returns true for two empty arrays', () => {
    expect(isDeepEqual([], [])).toBe(true)
  })

  it('returns true for distinct arrays holding the same items in the same order', () => {
    expect(isDeepEqual([1], [1])).toBe(true)
    expect(isDeepEqual([1, 2, 3], [1, 2, 3])).toBe(true)
    expect(isDeepEqual(['a', true, null, undefined, 2], ['a', true, null, undefined, 2])).toBe(true)
  })

  it('returns true for one and the same array', () => {
    const arr = [1, [2, { a: 3 }]]
    expect(isDeepEqual(arr, arr)).toBe(true)
  })

  it('returns false when an item differs', () => {
    expect(isDeepEqual([1, 2, 3], [1, 2, 4])).toBe(false)
    expect(isDeepEqual([1, 2, 3], [0, 2, 3])).toBe(false)
    expect(isDeepEqual([1], ['1'])).toBe(false)
    expect(isDeepEqual([null], [undefined])).toBe(false)
    expect(isDeepEqual([0], [false])).toBe(false)
  })

  it('returns false when the order differs', () => {
    expect(isDeepEqual([1, 2, 3], [3, 2, 1])).toBe(false)
    expect(isDeepEqual(['a', 'b'], ['b', 'a'])).toBe(false)
  })

  it('returns false when the lengths differ, in either direction', () => {
    expect(isDeepEqual([1, 2], [1, 2, 3])).toBe(false)
    expect(isDeepEqual([1, 2, 3], [1, 2])).toBe(false)
    expect(isDeepEqual([], [1])).toBe(false)
    expect(isDeepEqual([1], [])).toBe(false)
    expect(isDeepEqual([], [undefined])).toBe(false)
    expect(isDeepEqual([undefined], [])).toBe(false)
    expect(isDeepEqual([1, undefined], [1])).toBe(false)
  })

  it('compares nested arrays recursively', () => {
    expect(isDeepEqual([[1, 2], [3, [4, 5]]], [[1, 2], [3, [4, 5]]])).toBe(true)
    expect(isDeepEqual([[1, 2], [3, [4, 5]]], [[1, 2], [3, [4, 6]]])).toBe(false)
    expect(isDeepEqual([[1, 2], [3, [4, 5]]], [[1, 2], [3, [4]]])).toBe(false)
    expect(isDeepEqual([[]], [[]])).toBe(true)
    expect(isDeepEqual([[]], [])).toBe(false)
    expect(isDeepEqual([[]], [[[]]])).toBe(false)
    expect(isDeepEqual([1, 2], [[1, 2]])).toBe(false)
  })

  it('compares NaN items as equal and signed zeros as different', () => {
    expect(isDeepEqual([Number.NaN], [Number.NaN])).toBe(true)
    expect(isDeepEqual([0], [-0])).toBe(false)
  })

  it('finds a difference in the last item of a long array', () => {
    const a = Array.from({ length: 1000 }, (unused, i) => i)
    const b = Array.from({ length: 1000 }, (unused, i) => i)
    expect(isDeepEqual(a, b)).toBe(true)
    b[999] = -1
    expect(isDeepEqual(a, b)).toBe(false)
    expect(isDeepEqual(b, a)).toBe(false)
  })
})

describe('isDeepEqual with plain objects', () => {
  it('returns true for two empty objects', () => {
    expect(isDeepEqual({}, {})).toBe(true)
  })

  it('returns true for distinct objects with the same keys and values', () => {
    expect(isDeepEqual({ a: 1 }, { a: 1 })).toBe(true)
    expect(isDeepEqual({ a: 1, b: 'x', c: true, d: null }, { a: 1, b: 'x', c: true, d: null })).toBe(true)
    expect(isDeepEqual({ a: undefined }, { a: undefined })).toBe(true)
  })

  it('returns true for one and the same object', () => {
    const obj = { a: { b: [1, 2] } }
    expect(isDeepEqual(obj, obj)).toBe(true)
  })

  it('ignores the order of keys', () => {
    expect(isDeepEqual({ a: 1, b: 2, c: 3 }, { c: 3, a: 1, b: 2 })).toBe(true)
    expect(isDeepEqual({ x: { p: 1, q: 2 }, y: 0 }, { y: 0, x: { q: 2, p: 1 } })).toBe(true)
  })

  it('returns false when a value differs', () => {
    expect(isDeepEqual({ a: 1 }, { a: 2 })).toBe(false)
    expect(isDeepEqual({ a: 1, b: 2 }, { a: 1, b: 3 })).toBe(false)
    expect(isDeepEqual({ a: 1 }, { a: '1' })).toBe(false)
    expect(isDeepEqual({ a: null }, { a: undefined })).toBe(false)
    expect(isDeepEqual({ a: 0 }, { a: false })).toBe(false)
  })

  it('returns false when the values are swapped between keys', () => {
    expect(isDeepEqual({ a: 1, b: 2 }, { a: 2, b: 1 })).toBe(false)
  })

  it('returns false when one side has more keys, in either direction', () => {
    expect(isDeepEqual({ a: 1 }, { a: 1, b: 2 })).toBe(false)
    expect(isDeepEqual({ a: 1, b: 2 }, { a: 1 })).toBe(false)
    expect(isDeepEqual({}, { a: 1 })).toBe(false)
    expect(isDeepEqual({ a: 1 }, {})).toBe(false)
    expect(isDeepEqual({}, { a: undefined })).toBe(false)
    expect(isDeepEqual({ a: undefined }, {})).toBe(false)
  })

  it('returns false when the keys differ but the values agree', () => {
    expect(isDeepEqual({ a: 1 }, { b: 1 })).toBe(false)
    expect(isDeepEqual({ a: 1, b: 2 }, { a: 1, c: 2 })).toBe(false)
  })

  it('compares nested objects recursively', () => {
    expect(isDeepEqual({ a: { b: { c: 1 } } }, { a: { b: { c: 1 } } })).toBe(true)
    expect(isDeepEqual({ a: { b: { c: 1 } } }, { a: { b: { c: 2 } } })).toBe(false)
    expect(isDeepEqual({ a: { b: { c: 1 } } }, { a: { b: { d: 1 } } })).toBe(false)
    expect(isDeepEqual({ a: { b: { c: 1 } } }, { a: { b: {} } })).toBe(false)
    expect(isDeepEqual({ a: {} }, { a: {} })).toBe(true)
    expect(isDeepEqual({ a: {} }, { a: { b: {} } })).toBe(false)
  })

  it('compares objects and arrays nested in each other', () => {
    interface Sample {
      id: number
      tags: string[]
      items: { n: number, sub: unknown[] }[]
      meta: { flags: boolean[], name: string }
    }
    const make = (): Sample => ({
      id: 7,
      tags: ['x', 'y'],
      items: [{ n: 1, sub: [1, 2, { deep: null }] }, { n: 2, sub: [] }],
      meta: { flags: [true, false], name: 'm' },
    })
    expect(isDeepEqual(make(), make())).toBe(true)

    const changedDeep = make()
    changedDeep.items[0].sub[2] = { deep: undefined }
    expect(isDeepEqual(make(), changedDeep)).toBe(false)
    expect(isDeepEqual(changedDeep, make())).toBe(false)

    const shorter = make()
    shorter.meta.flags.pop()
    expect(isDeepEqual(make(), shorter)).toBe(false)
    expect(isDeepEqual(shorter, make())).toBe(false)

    const reordered = make()
    reordered.tags.reverse()
    expect(isDeepEqual(make(), reordered)).toBe(false)
  })

  it('compares deeply nested structures', () => {
    const nest = (depth: number, leaf: unknown): unknown => {
      let value: unknown = leaf
      for (let i = 0; i < depth; i++)
        value = i % 2 === 0 ? { child: value } : [value]
      return value
    }
    expect(isDeepEqual(nest(50, 'end'), nest(50, 'end'))).toBe(true)
    expect(isDeepEqual(nest(50, 'end'), nest(50, 'END'))).toBe(false)
    expect(isDeepEqual(nest(50, 'end'), nest(49, 'end'))).toBe(false)
  })
})

describe('isDeepEqual across kinds of value', () => {
  it('never equates an array with a plain object', () => {
    expect(isDeepEqual([], {})).toBe(false)
    expect(isDeepEqual({}, [])).toBe(false)
    expect(isDeepEqual([1], { 0: 1 })).toBe(false)
    expect(isDeepEqual({ 0: 1 }, [1])).toBe(false)
    expect(isDeepEqual(['a'], { 0: 'a', length: 1 })).toBe(false)
    expect(isDeepEqual({ a: [] }, { a: {} })).toBe(false)
    expect(isDeepEqual([{}], [[]])).toBe(false)
  })

  it('never equates null or undefined with an object or an array', () => {
    expect(isDeepEqual(null, {})).toBe(false)
    expect(isDeepEqual({}, null)).toBe(false)
    expect(isDeepEqual(null, [])).toBe(false)
    expect(isDeepEqual([], null)).toBe(false)
    expect(isDeepEqual(undefined, {})).toBe(false)
    expect(isDeepEqual({}, undefined)).toBe(false)
    expect(isDeepEqual(undefined, [])).toBe(false)
  })

  it('never equates a primitive with an object or an array holding it', () => {
    expect(isDeepEqual(1, [1])).toBe(false)
    expect(isDeepEqual([1], 1)).toBe(false)
    expect(isDeepEqual('a', ['a'])).toBe(false)
    expect(isDeepEqual('', [])).toBe(false)
    expect(isDeepEqual(0, {})).toBe(false)
    expect(isDeepEqual('[object Object]', {})).toBe(false)
    expect(isDeepEqual('1,2', [1, 2])).toBe(false)
  })

  it('compares functions and dates by identity', () => {
    const fn = () => 1
    const other = () => 1
    expect(isDeepEqual(fn, fn)).toBe(true)
    expect(isDeepEqual(fn, other)).toBe(false)
    expect(isDeepEqual({ cb: fn }, { cb: fn })).toBe(true)
    expect(isDeepEqual({ cb: fn }, { cb: other })).toBe(false)
    expect(isDeepEqual([fn], [fn])).toBe(true)

    const date = new Date(0)
    expect(isDeepEqual(date, date)).toBe(true)
    expect(isDeepEqual({ at: date }, { at: date })).toBe(true)
    expect(isDeepEqual(new Date(0), new Date(0))).toBe(false)
    expect(isDeepEqual(new Date(0), new Date(1))).toBe(false)
    expect(isDeepEqual(date, {})).toBe(false)
    expect(isDeepEqual(date, 0)).toBe(false)
  })
})

describe('isDeepEqual as an operation', () => {
  it('gives the same answer with its arguments swapped', () => {
    const pairs: [unknown, unknown][] = [
      [1, 1],
      [1, 2],
      ['a', 'a'],
      [null, undefined],
      [[1, 2], [1, 2]],
      [[1, 2], [2, 1]],
      [[1, 2], [1, 2, 3]],
      [{ a: 1, b: [1] }, { b: [1], a: 1 }],
      [{ a: 1 }, { a: 1, b: 2 }],
      [{ a: [1, { b: 2 }] }, { a: [1, { b: 3 }] }],
      [[], {}],
    ]
    const expected = [true, false, true, false, true, false, false, true, false, false, false]
    expect(pairs.map(([x, y]) => isDeepEqual(x, y))).toEqual(expected)
    expect(pairs.map(([x, y]) => isDeepEqual(y, x))).toEqual(expected)
  })

  it('leaves its arguments unchanged', () => {
    const a = { list: [3, 1, 2], inner: { z: 1, y: [{ k: 'v' }] } }
    const b = { inner: { y: [{ k: 'v' }], z: 1 }, list: [3, 1, 2] }
    expect(isDeepEqual(a, b)).toBe(true)
    expect(a).toEqual({ list: [3, 1, 2], inner: { z: 1, y: [{ k: 'v' }] } })
    expect(b).toEqual({ inner: { y: [{ k: 'v' }], z: 1 }, list: [3, 1, 2] })
    expect(Object.keys(a)).toEqual(['list', 'inner'])
    expect(Object.keys(b)).toEqual(['inner', 'list'])
    expect(Object.keys(a.inner)).toEqual(['z', 'y'])
    expect(Object.keys(b.inner)).toEqual(['y', 'z'])
  })

  it('follows changes made to the values between calls', () => {
    const a: { items: number[], info: Record<string, number> } = { items: [1], info: { n: 1 } }
    const b: { items: number[], info: Record<string, number> } = { items: [1], info: { n: 1 } }
    expect(isDeepEqual(a, b)).toBe(true)
    expect(isDeepEqual(a, b)).toBe(true)

    b.items.push(2)
    expect(isDeepEqual(a, b)).toBe(false)
    expect(isDeepEqual(a, b)).toBe(false)

    a.items.push(2)
    expect(isDeepEqual(a, b)).toBe(true)

    a.info.extra = 5
    expect(isDeepEqual(a, b)).toBe(false)

    b.info.extra = 5
    expect(isDeepEqual(a, b)).toBe(true)

    delete a.info.n
    expect(isDeepEqual(a, b)).toBe(false)

    delete b.info.n
    expect(isDeepEqual(a, b)).toBe(true)
  })
})
