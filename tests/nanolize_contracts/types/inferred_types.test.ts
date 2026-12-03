import type { ArgumentsType, DeepMerge, ElementOf, MergeInsertions, UnionToIntersection } from '../../../src/index'
import { describe, expect, it } from 'vitest'
import {
  at,
  capitalize,
  clamp,
  deepMerge,
  deepMergeWithArray,
  ensurePrefix,
  last,
  mergeArrayable,
  noop,
  objectKeys,
  range,
  remove,
  sum,
  toArray,
} from '../../../src/index'

describe('the type ArgumentsType', () => {
  it('is the tuple of a function\'s arguments, which can be spread into it', () => {
    const above: ArgumentsType<typeof clamp> = [15, 0, 10]
    const below: ArgumentsType<typeof clamp> = [-5, 0, 10]
    const within: ArgumentsType<typeof clamp> = [5, 0, 10]

    expect(clamp(...above)).toBe(10)
    expect(clamp(...below)).toBe(0)
    expect(clamp(...within)).toBe(5)

    const prefix: ArgumentsType<typeof ensurePrefix> = ['abc', 'hello']
    expect(ensurePrefix(...prefix)).toBe('abchello')
  })

  it('is empty for a function without arguments', () => {
    const none: ArgumentsType<typeof noop> = []

    expect(noop(...none)).toBeUndefined()
  })

  it('keeps optional and rest arguments', () => {
    const stepped: ArgumentsType<(start: number, stop: number, step?: number) => number[]> = [1, 7, 2]
    const unstepped: ArgumentsType<(start: number, stop: number, step?: number) => number[]> = [2, 5]
    expect(range(...stepped)).toEqual([1, 3, 5])
    expect(range(...unstepped)).toEqual([2, 3, 4])

    const numbers: ArgumentsType<(...args: number[]) => number> = [1, 2, 3, 4]
    expect(sum(...numbers)).toBe(10)
  })

  it('types the arguments a wrapper passes on', () => {
    function callWith<F extends (...args: any[]) => any>(fn: F, ...args: ArgumentsType<F>): ReturnType<F> {
      return fn(...args)
    }

    expect(callWith(clamp, 7, 0, 3)).toBe(3)
    expect(callWith(capitalize, 'hello')).toBe('Hello')
    expect(callWith(toArray<number>, 1)).toEqual([1])
  })
})

describe('the type ElementOf', () => {
  it('is the type of an array\'s elements', () => {
    const words = ['a', 'b', 'c']
    const lastWord: ElementOf<typeof words> = last(words)
    const second: ElementOf<typeof words> = at(words, 1)
    const fromEnd: ElementOf<string[]> = at(words, -3)
    const text: string = lastWord

    expect(text).toBe('c')
    expect(second).toBe('b')
    expect(fromEnd).toBe('a')
  })

  it('types a value that goes into or out of the array', () => {
    const list = range(1, 4)
    const victim: ElementOf<typeof list> = 2

    expect(remove(list, victim)).toBe(true)
    expect(list).toEqual([1, 3])
    expect(remove(list, victim)).toBe(false)
    expect(list).toEqual([1, 3])

    const wrapped: ElementOf<number[][]> = toArray(victim)
    expect(wrapped).toEqual([2])
  })

  it('takes the union of the elements of a mixed array', () => {
    const mixed: (string | number)[] = ['a', 1]
    const items: ElementOf<typeof mixed>[] = mergeArrayable(mixed, 'b', [2])

    expect(items).toEqual(['a', 1, 'b', 2])
  })

  it('leaves no value for what is not an array', () => {
    const nothing: ElementOf<number>[] = []

    expect(mergeArrayable(nothing, nothing)).toEqual([])
    expect(last(nothing)).toBeUndefined()
  })
})

describe('the type UnionToIntersection', () => {
  function combine<T extends object[]>(...parts: T): UnionToIntersection<T[number]> {
    return deepMerge({}, ...parts) as UnionToIntersection<T[number]>
  }

  it('has the members of every item of the union', () => {
    const user = combine({ id: 1 }, { name: 'ann' }, { active: true })
    const id: number = user.id
    const name: string = user.name
    const active: boolean = user.active

    expect(user).toEqual({ id: 1, name: 'ann', active: true })
    expect([id, name, active]).toEqual([1, 'ann', true])
    expect(objectKeys(user)).toEqual(['id', 'name', 'active'])
  })

  it('is the item itself for a union of one', () => {
    const only: UnionToIntersection<{ id: number }> = combine({ id: 7 })

    expect(only).toEqual({ id: 7 })
    expect(objectKeys(only)).toEqual(['id'])
  })

  it('accepts a value that satisfies each item', () => {
    type Part = { host: string } | { port: number }
    const whole: UnionToIntersection<Part> = { host: 'localhost', port: 80 }
    const merged: UnionToIntersection<Part> = deepMerge<Part>({ host: 'example' }, whole) as UnionToIntersection<Part>

    expect(merged).toEqual({ host: 'localhost', port: 80 })
    expect(ensurePrefix('//', merged.host)).toBe('//localhost')
    expect(clamp(merged.port, 0, 50)).toBe(50)
  })
})

describe('the type DeepMerge', () => {
  it('is the type of what deepMerge returns, with the keys of both sides', () => {
    const base = { name: 'app', server: { host: 'localhost' } }
    const override = { server: { secure: true }, debug: false }
    const merged: DeepMerge<typeof base, typeof override> = deepMerge(base, override)
    const name: string = merged.name
    const host: string = merged.server.host
    const secure: boolean = merged.server.secure
    const debug: boolean = merged.debug

    expect(merged).toEqual({ name: 'app', server: { host: 'localhost', secure: true }, debug: false })
    expect([name, host, secure, debug]).toEqual(['app', 'localhost', true, false])
    expect(objectKeys(merged)).toEqual(['name', 'server', 'debug'])
    expect(objectKeys(merged.server)).toEqual(['host', 'secure'])
  })

  it('takes a key of one side alone as that side has it', () => {
    const left = { a: 1 }
    const right = { b: ['x'] }
    const merged: DeepMerge<typeof left, typeof right> = deepMergeWithArray(left, right)
    const a: number = merged.a
    const b: string[] = merged.b

    expect(merged).toEqual({ a: 1, b: ['x'] })
    expect(sum(a, 1)).toBe(2)
    expect(last(b)).toBe('x')
  })

  it('is the other side when one side is empty', () => {
    const filled = { a: { b: 'c' } }
    const fromEmpty: DeepMerge<object, typeof filled> = deepMerge({}, filled)
    const intoEmpty: DeepMerge<typeof filled, object> = deepMerge({ a: { b: 'd' } }, {})

    expect(fromEmpty).toEqual({ a: { b: 'c' } })
    expect(capitalize(fromEmpty.a.b)).toBe('C')
    expect(intoEmpty).toEqual({ a: { b: 'd' } })
    expect(capitalize(intoEmpty.a.b)).toBe('D')
  })
})

describe('the type MergeInsertions', () => {
  it('flattens an intersection of objects into one object, at every depth', () => {
    type Parts = { a: number } & { b: { c: string } & { d: boolean } }
    const flat: MergeInsertions<Parts> = deepMerge({ a: 1 }, { b: { c: 'x', d: true } })
    const asParts: Parts = flat

    expect(flat).toEqual({ a: 1, b: { c: 'x', d: true } })
    expect(objectKeys(asParts)).toEqual(['a', 'b'])
    expect(objectKeys(flat.b)).toEqual(['c', 'd'])
  })

  it('leaves what is not an object as it is', () => {
    const total: MergeInsertions<number> = sum(1, 2)
    const word: MergeInsertions<string> = capitalize('hello')
    const absent: MergeInsertions<undefined> = last([])

    expect(total).toBe(3)
    expect(word).toBe('Hello')
    expect(absent).toBeUndefined()
  })
})
