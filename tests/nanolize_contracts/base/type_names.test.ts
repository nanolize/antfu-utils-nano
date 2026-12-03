import { describe, expect, it } from 'vitest'
import { getTypeName, toString } from '../../../src/index'

class Plain {
  value = 1
}

class Tagged {
  get [Symbol.toStringTag](): string {
    return 'Custom Tag'
  }
}

function named(): number {
  return 1
}

describe('toString', () => {
  it('gives the object tag of null and undefined', () => {
    expect(toString(null)).toBe('[object Null]')
    expect(toString(undefined)).toBe('[object Undefined]')
  })

  it('gives the object tag of primitives', () => {
    expect(toString(0)).toBe('[object Number]')
    expect(toString(Number.NaN)).toBe('[object Number]')
    expect(toString('')).toBe('[object String]')
    expect(toString('text')).toBe('[object String]')
    expect(toString(true)).toBe('[object Boolean]')
    expect(toString(false)).toBe('[object Boolean]')
    expect(toString(Symbol('s'))).toBe('[object Symbol]')
    expect(toString(1n)).toBe('[object BigInt]')
  })

  it('gives the object tag of built-in objects', () => {
    expect(toString({})).toBe('[object Object]')
    expect(toString([])).toBe('[object Array]')
    expect(toString([1, 2])).toBe('[object Array]')
    expect(toString(new Date(0))).toBe('[object Date]')
    expect(toString(/x/g)).toBe('[object RegExp]')
    expect(toString(new Map())).toBe('[object Map]')
    expect(toString(new Set())).toBe('[object Set]')
    expect(toString(new WeakMap())).toBe('[object WeakMap]')
    expect(toString(new Error('e'))).toBe('[object Error]')
    expect(toString(new TypeError('e'))).toBe('[object Error]')
    expect(toString(Promise.resolve())).toBe('[object Promise]')
    expect(toString(new Uint8Array(1))).toBe('[object Uint8Array]')
    expect(toString(Math)).toBe('[object Math]')
    expect(toString(JSON)).toBe('[object JSON]')
  })

  it('gives the object tag of functions and classes', () => {
    expect(toString(named)).toBe('[object Function]')
    expect(toString(() => {})).toBe('[object Function]')
    expect(toString(Plain)).toBe('[object Function]')
    expect(toString(async () => {})).toBe('[object AsyncFunction]')
    expect(toString(function* () {})).toBe('[object GeneratorFunction]')
  })

  it('does not use an own toString or the string value of the argument', () => {
    expect(toString({ toString: () => 'custom' })).toBe('[object Object]')
    expect(toString('[object Array]')).toBe('[object String]')
    expect(toString(Object.create(null))).toBe('[object Object]')
    expect(toString(new Plain())).toBe('[object Object]')
  })

  it('uses Symbol.toStringTag where the value defines one', () => {
    expect(toString(new Tagged())).toBe('[object Custom Tag]')
    expect(toString({ [Symbol.toStringTag]: 'X' })).toBe('[object X]')
    expect(toString({ [Symbol.toStringTag]: '' })).toBe('[object ]')
  })
})

describe('getTypeName', () => {
  it('names null and undefined', () => {
    expect(getTypeName(null)).toBe('null')
    expect(getTypeName(undefined)).toBe('undefined')
  })

  it('names primitives by their typeof', () => {
    expect(getTypeName(0)).toBe('number')
    expect(getTypeName(-1.5)).toBe('number')
    expect(getTypeName(Number.NaN)).toBe('number')
    expect(getTypeName(Number.POSITIVE_INFINITY)).toBe('number')
    expect(getTypeName('')).toBe('string')
    expect(getTypeName('null')).toBe('string')
    expect(getTypeName(true)).toBe('boolean')
    expect(getTypeName(false)).toBe('boolean')
    expect(getTypeName(Symbol('s'))).toBe('symbol')
    expect(getTypeName(Symbol.iterator)).toBe('symbol')
    expect(getTypeName(1n)).toBe('bigint')
  })

  it('names objects by their lowercased object tag', () => {
    expect(getTypeName({})).toBe('object')
    expect(getTypeName(Object.create(null))).toBe('object')
    expect(getTypeName(new Plain())).toBe('object')
    expect(getTypeName([])).toBe('array')
    expect(getTypeName([null])).toBe('array')
    expect(getTypeName(new Date(0))).toBe('date')
    expect(getTypeName(/x/)).toBe('regexp')
    expect(getTypeName(new Map())).toBe('map')
    expect(getTypeName(new Set())).toBe('set')
    expect(getTypeName(new WeakMap())).toBe('weakmap')
    expect(getTypeName(new WeakSet())).toBe('weakset')
    expect(getTypeName(new Error('e'))).toBe('error')
    expect(getTypeName(new RangeError('e'))).toBe('error')
    expect(getTypeName(Promise.resolve())).toBe('promise')
    expect(getTypeName(new Uint8Array(1))).toBe('uint8array')
    expect(getTypeName(new ArrayBuffer(1))).toBe('arraybuffer')
    expect(getTypeName(Math)).toBe('math')
    expect(getTypeName(JSON)).toBe('json')
  })

  it('names boxed primitives like the primitive they wrap', () => {
    // eslint-disable-next-line no-new-wrappers, unicorn/new-for-builtins
    expect(getTypeName(new Number(1))).toBe('number')
    // eslint-disable-next-line no-new-wrappers, unicorn/new-for-builtins
    expect(getTypeName(new String('a'))).toBe('string')
    // eslint-disable-next-line no-new-wrappers, unicorn/new-for-builtins
    expect(getTypeName(new Boolean(false))).toBe('boolean')
  })

  it('names functions by their lowercased object tag', () => {
    expect(getTypeName(named)).toBe('function')
    expect(getTypeName(() => {})).toBe('function')
    expect(getTypeName(Plain)).toBe('function')
    expect(getTypeName(Date)).toBe('function')
    expect(getTypeName(async () => {})).toBe('asyncfunction')
    expect(getTypeName(function* () {})).toBe('generatorfunction')
  })

  it('lowercases a custom Symbol.toStringTag and keeps the rest of it', () => {
    expect(getTypeName(new Tagged())).toBe('custom tag')
    expect(getTypeName({ [Symbol.toStringTag]: 'HTMLDivElement' })).toBe('htmldivelement')
    expect(getTypeName({ [Symbol.toStringTag]: '' })).toBe('')
  })

  it('agrees with toString for objects: the tag without its brackets, lowercased', () => {
    const values: unknown[] = [{}, [], new Date(0), /x/, new Map(), named, new Tagged()]
    const names = values.map(v => getTypeName(v))
    const tags = values.map(v => toString(v))
    expect(names).toEqual(['object', 'array', 'date', 'regexp', 'map', 'function', 'custom tag'])
    expect(tags).toEqual([
      '[object Object]',
      '[object Array]',
      '[object Date]',
      '[object RegExp]',
      '[object Map]',
      '[object Function]',
      '[object Custom Tag]',
    ])
  })
})
