import type { Arrayable, Awaitable, Constructor, Fn, Nullable } from '../../../src/index'
import type { Fn as TypesFn } from '../../../src/types'
import { describe, expect, it } from 'vitest'
import {
  batchInvoke,
  createControlledPromise,
  flattenArrayable,
  getTypeName,
  invoke,
  isDate,
  mergeArrayable,
  noNull,
  notNullish,
  notUndefined,
  p,
  sleep,
  tap,
  toArray,
} from '../../../src/index'

describe('the type Arrayable', () => {
  it('holds one item or an array of items, which toArray turns into an array', () => {
    const single: Arrayable<number> = 1
    const many: Arrayable<number> = [1, 2]
    const empty: Arrayable<number> = []
    const text: Arrayable<string> = 'ab'

    expect(toArray(single)).toEqual([1])
    expect(toArray(many)).toEqual([1, 2])
    expect(toArray(empty)).toEqual([])
    expect(toArray(text)).toEqual(['ab'])
  })

  it('nests, so that flattenArrayable takes items and arrays of items alike', () => {
    const mixed: Arrayable<number | number[]> = [1, [2, 3], 4]
    const lone: Arrayable<number | number[]> = 5

    expect(flattenArrayable(mixed)).toEqual([1, 2, 3, 4])
    expect(flattenArrayable(lone)).toEqual([5])
  })
})

describe('the type Nullable', () => {
  it('admits null and undefined beside the value', () => {
    const present: Nullable<Arrayable<string>> = 'a'
    const listed: Nullable<Arrayable<string>> = ['b', 'c']
    const nothing: Nullable<Arrayable<string>> = null
    const missing: Nullable<Arrayable<string>> = undefined

    expect(toArray(nothing)).toEqual([])
    expect(toArray(missing)).toEqual([])
    expect(flattenArrayable(nothing)).toEqual([])
    expect(mergeArrayable(present, nothing, listed, missing)).toEqual(['a', 'b', 'c'])
  })

  it('narrows back to the value with the guards', () => {
    const values: Nullable<number>[] = [0, null, 1, undefined, 2]

    const defined: number[] = values.filter(notNullish)
    const withoutNull: (number | undefined)[] = values.filter(noNull)
    const withoutUndefined: (number | null)[] = values.filter(notUndefined)

    expect(defined).toEqual([0, 1, 2])
    expect(withoutNull).toEqual([0, 1, undefined, 2])
    expect(withoutUndefined).toEqual([0, null, 1, 2])
  })
})

describe('the type Fn', () => {
  it('is a function without arguments that returns nothing by default', () => {
    const calls: string[] = []
    const first: Fn = () => {
      calls.push('first')
    }
    const second: Fn = () => {
      calls.push('second')
    }
    const fns: Nullable<Fn>[] = [first, null, second, undefined]

    batchInvoke(fns)
    expect(calls).toEqual(['first', 'second'])

    batchInvoke(fns)
    expect(calls).toEqual(['first', 'second', 'first', 'second'])

    batchInvoke([])
    batchInvoke([null, undefined])
    expect(calls).toEqual(['first', 'second', 'first', 'second'])
  })

  it('carries the type of the result it is given', () => {
    const answer: Fn<number> = () => 42
    const words: Fn<string[]> = () => ['a', 'b']

    const n: number = invoke(answer)
    const list: string[] = invoke(words)

    expect(n).toBe(42)
    expect(list).toEqual(['a', 'b'])
  })

  it('is the same type from src/types and from src/index', () => {
    const fromTypes: TypesFn<string> = () => 'types'
    const fromIndex: Fn<string> = fromTypes
    const back: TypesFn<string> = fromIndex

    expect(invoke(fromIndex)).toBe('types')
    expect(invoke(back)).toBe('types')

    const calls: number[] = []
    const plain: TypesFn = () => {
      calls.push(calls.length)
    }
    const fns: Nullable<Fn>[] = [plain, plain, null]
    batchInvoke(fns)
    expect(calls).toEqual([0, 1])
  })

  it('serves as the callback that sleep waits for', async () => {
    const order: string[] = []
    const callback: Fn<Awaitable<void>> = async () => {
      await Promise.resolve()
      order.push('callback')
    }

    await sleep(0, callback)
    order.push('after sleep')

    expect(order).toEqual(['callback', 'after sleep'])
  })
})

describe('the type Awaitable', () => {
  it('holds a value, a promise of it or a thenable of it', async () => {
    const plain: Awaitable<number> = 1
    const promised: Awaitable<number> = Promise.resolve(2)
    const thenable: Awaitable<number> = {
      then: (onfulfilled, onrejected) => Promise.resolve(3).then(onfulfilled, onrejected),
    }
    const items: Awaitable<number>[] = [plain, promised, thenable]

    const resolved: number[] = await p(items)
    expect(resolved).toEqual([1, 2, 3])

    const doubled: number[] = await p(items).map(i => i * 2)
    expect(doubled).toEqual([2, 4, 6])
  })

  it('is what a controlled promise is resolved with', async () => {
    const direct: Awaitable<string> = 'direct'
    const later: Awaitable<string> = Promise.resolve('later')

    const one = createControlledPromise<string>()
    one.resolve(direct)
    expect(await one).toBe('direct')

    const two = createControlledPromise<string>()
    two.resolve(later)
    expect(await two).toBe('later')
  })

  it('is what a callback of sleep may return', async () => {
    const seen: string[] = []
    const now: Fn<Awaitable<string>> = () => {
      seen.push('now')
      return 'now'
    }
    const soon: Fn<Awaitable<string>> = () => Promise.resolve().then(() => {
      seen.push('soon')
      return 'soon'
    })

    expect(await sleep(0, now)).toBeUndefined()
    expect(seen).toEqual(['now'])
    expect(await sleep(0, soon)).toBeUndefined()
    expect(seen).toEqual(['now', 'soon'])
  })
})

describe('the type Constructor', () => {
  class Point {
    constructor(public x = 0, public y = 0) {}
  }

  function create<T>(Ctor: Constructor<T>, ...args: unknown[]): T {
    return new Ctor(...args)
  }

  it('is a class that builds the given type from any arguments', () => {
    const PointCtor: Constructor<Point> = Point

    const origin = create(PointCtor)
    expect(origin).toBeInstanceOf(Point)
    expect([origin.x, origin.y]).toEqual([0, 0])

    const moved = tap(create(PointCtor, 1, 2), (point) => {
      point.x += 10
    })
    expect(moved).toBeInstanceOf(Point)
    expect([moved.x, moved.y]).toEqual([11, 2])
    expect(getTypeName(moved)).toBe('object')
  })

  it('accepts built-in classes', () => {
    const DateCtor: Constructor<Date> = Date
    const made: Date = create(DateCtor, 0)

    expect(isDate(made)).toBe(true)
    expect(getTypeName(made)).toBe('date')
    expect(made.getTime()).toBe(0)

    const MapCtor: Constructor<Map<string, number>> = Map
    const map = create(MapCtor, [['a', 1]])
    expect(getTypeName(map)).toBe('map')
    expect(toArray(map.get('a'))).toEqual([1])
  })

  it('extends a base class in a mixin', () => {
    function withLabel<TBase extends Constructor<object>>(Base: TBase) {
      return class extends Base {
        label = 'labelled'
      }
    }
    const Labelled = withLabel(Point)
    const made = new Labelled(3, 4)

    expect(made).toBeInstanceOf(Point)
    expect([made.x, made.y, made.label]).toEqual([3, 4, 'labelled'])
  })

  it('builds nothing in particular by default', () => {
    const log: string[] = []
    const Anything: Constructor = class {
      constructor(name: string) {
        log.push(name)
      }
    }
    const made: unknown = tap(new Anything('made'), () => log.push('tapped'))

    expect(log).toEqual(['made', 'tapped'])
    expect(getTypeName(made)).toBe('object')
  })
})
