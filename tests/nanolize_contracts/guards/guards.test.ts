import { describe, expect, it } from 'vitest'
import { isTruthy, noNull, notNullish, notUndefined } from '../../../src/index'

type Case = [label: string, value: unknown]

// Values that are neither null nor undefined, including every falsy one.
const defined: Case[] = [
  ['0', 0],
  ['-0', -0],
  ['NaN', Number.NaN],
  ['0n', 0n],
  ['empty string', ''],
  ['false', false],
  ['true', true],
  ['1', 1],
  ['string', 'foo'],
  ['empty array', []],
  ['empty object', {}],
  ['function', () => null],
  ['symbol', Symbol('foo')],
]

describe('notNullish', () => {
  it('returns false for null and for undefined', () => {
    expect(notNullish(null)).toBe(false)
    expect(notNullish(undefined)).toBe(false)
  })

  it('returns true for every other value, falsy ones included', () => {
    for (const [label, value] of defined)
      expect(notNullish(value), label).toBe(true)
  })

  it('filters null and undefined out of an array and keeps the order', () => {
    const input: (number | string | boolean | null | undefined)[] = [null, 0, undefined, '', false, null, 2, undefined]
    const output: (number | string | boolean)[] = input.filter(notNullish)
    expect(output).toEqual([0, '', false, 2])
  })

  it('decides by the value alone when used as a filter callback', () => {
    // null and undefined stand at truthy indexes, 0 at index 0
    expect([0, null, undefined, 1].filter(notNullish)).toEqual([0, 1])
    expect([null, undefined].filter(notNullish)).toEqual([])
    expect([].filter(notNullish)).toEqual([])
  })
})

describe('noNull', () => {
  it('returns false for null only', () => {
    expect(noNull(null)).toBe(false)
  })

  it('returns true for undefined', () => {
    expect(noNull(undefined)).toBe(true)
  })

  it('returns true for every other value, falsy ones included', () => {
    for (const [label, value] of defined)
      expect(noNull(value), label).toBe(true)
  })

  it('filters only null out of an array and keeps undefined', () => {
    const input: (number | string | boolean | null | undefined)[] = [null, 0, undefined, '', false, null, 2]
    const output: (number | string | boolean | undefined)[] = input.filter(noNull)
    expect(output).toEqual([0, undefined, '', false, 2])
    expect(output).toHaveLength(5)
    expect(output[1]).toBe(undefined)
    expect([null, null].filter(noNull)).toEqual([])
    expect([].filter(noNull)).toEqual([])
  })
})

describe('notUndefined', () => {
  it('returns false for undefined only', () => {
    expect(notUndefined(undefined)).toBe(false)
  })

  it('returns true for null', () => {
    expect(notUndefined(null)).toBe(true)
  })

  it('returns true for every other value, falsy ones included', () => {
    for (const [label, value] of defined)
      expect(notUndefined(value), label).toBe(true)
  })

  it('filters only undefined out of an array and keeps null', () => {
    const input: (number | string | boolean | null | undefined)[] = [undefined, 0, null, '', false, undefined, 2]
    const output: (number | string | boolean | null)[] = input.filter(notUndefined)
    expect(output).toEqual([0, null, '', false, 2])
    expect(output).toHaveLength(5)
    expect(output[1]).toBe(null)
    expect([undefined, undefined].filter(notUndefined)).toEqual([])
    expect([].filter(notUndefined)).toEqual([])
  })
})

describe('isTruthy', () => {
  it('returns false for every falsy value', () => {
    const falsy: Case[] = [
      ['false', false],
      ['0', 0],
      ['-0', -0],
      ['0n', 0n],
      ['NaN', Number.NaN],
      ['empty string', ''],
      ['null', null],
      ['undefined', undefined],
    ]
    for (const [label, value] of falsy)
      expect(isTruthy(value), label).toBe(false)
  })

  it('returns the boolean true, not the value, for truthy values', () => {
    const truthy: Case[] = [
      ['true', true],
      ['1', 1],
      ['-1', -1],
      ['Infinity', Number.POSITIVE_INFINITY],
      ['1n', 1n],
      ['string', 'foo'],
      ['blank string', ' '],
      ['string 0', '0'],
      ['string false', 'false'],
      ['empty array', []],
      ['empty object', {}],
      ['function', () => false],
      ['symbol', Symbol('foo')],
    ]
    for (const [label, value] of truthy)
      expect(isTruthy(value), label).toBe(true)
  })

  it('filters every falsy value out of an array and keeps the order', () => {
    const input: (number | string | boolean | bigint | null | undefined)[] = [0, 1, '', 'a', false, true, null, undefined, Number.NaN, 0n, 2n, '0', -1]
    const output: (number | string | boolean | bigint)[] = input.filter(isTruthy)
    expect(output).toEqual([1, 'a', true, 2n, '0', -1])
    expect([0, '', false, null, undefined].filter(isTruthy)).toEqual([])
    expect([].filter(isTruthy)).toEqual([])
  })
})

describe('guards compared on the same input', () => {
  it('each guard removes exactly its own set of values', () => {
    const input = [null, undefined, 0, '', false, 'x']
    expect(input.filter(notNullish)).toEqual([0, '', false, 'x'])
    expect(input.filter(noNull)).toEqual([undefined, 0, '', false, 'x'])
    expect(input.filter(notUndefined)).toEqual([null, 0, '', false, 'x'])
    expect(input.filter(isTruthy)).toEqual(['x'])
  })

  it('leaves the filtered array untouched and gives the same result when repeated', () => {
    const input = [null, undefined, 0, 'x']
    const first = input.filter(notNullish)
    const second = input.filter(notNullish)
    expect(first).toEqual([0, 'x'])
    expect(second).toEqual([0, 'x'])
    expect(input).toEqual([null, undefined, 0, 'x'])
    expect(input).toHaveLength(4)
    expect(input.filter(isTruthy).filter(isTruthy)).toEqual(['x'])
    expect(input.filter(noNull).filter(notUndefined)).toEqual([0, 'x'])
  })
})
