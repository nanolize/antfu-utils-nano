import type { Arrayable, Nullable } from './types'
import { clamp } from './math'

export function toArray<T>(array?: Nullable<Arrayable<T>>): Array<T> {
  return array == null ? [] : Array.isArray(array) ? array : [array]
}

export function flattenArrayable<T>(array?: Nullable<Arrayable<T | Array<T>>>): Array<T> {
  return toArray(array).flat() as Array<T>
}

export function mergeArrayable<T>(...args: Nullable<Arrayable<T>>[]): Array<T> {
  return args.flatMap(item => toArray(item))
}

export type PartitionFilter<T> = (i: T, idx: number, arr: readonly T[]) => any

// Returns one bucket per filter (an item goes to the first filter it passes) plus a last bucket for the rest.
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>): [T[], T[]]
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>, f2: PartitionFilter<T>): [T[], T[], T[]]
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>, f2: PartitionFilter<T>, f3: PartitionFilter<T>): [T[], T[], T[], T[]]
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>, f2: PartitionFilter<T>, f3: PartitionFilter<T>, f4: PartitionFilter<T>): [T[], T[], T[], T[], T[]]
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>, f2: PartitionFilter<T>, f3: PartitionFilter<T>, f4: PartitionFilter<T>, f5: PartitionFilter<T>): [T[], T[], T[], T[], T[], T[]]
export function partition<T>(array: readonly T[], f1: PartitionFilter<T>, f2: PartitionFilter<T>, f3: PartitionFilter<T>, f4: PartitionFilter<T>, f5: PartitionFilter<T>, f6: PartitionFilter<T>): [T[], T[], T[], T[], T[], T[], T[]]
export function partition<T>(array: readonly T[], ...filters: PartitionFilter<T>[]): T[][] {
  const buckets: T[][] = Array.from({ length: filters.length + 1 }, () => [])
  array.forEach((item, idx) => {
    const hit = filters.findIndex(filter => filter(item, idx, array))
    buckets[hit < 0 ? filters.length : hit].push(item)
  })
  return buckets
}

export function uniq<T>(array: readonly T[]): T[] {
  return [...new Set(array)]
}

export function uniqueBy<T>(array: readonly T[], equalFn: (a: any, b: any) => boolean): T[] {
  const kept: T[] = []
  array.forEach((item) => {
    if (!kept.some(other => equalFn(item, other)))
      kept.push(item)
  })
  return kept
}

export function last(array: readonly []): undefined
export function last<T>(array: readonly T[]): T
export function last<T>(array: readonly T[]): T | undefined {
  return at(array, -1)
}

export function remove<T>(array: T[], value: T) {
  const index = array ? array.indexOf(value) : -1
  if (index >= 0)
    array.splice(index, 1)
  return index >= 0
}

export function at(array: readonly [], index: number): undefined
export function at<T>(array: readonly T[], index: number): T
export function at<T>(array: readonly T[], index: number): T | undefined {
  return array[index < 0 ? index + array.length : index]
}

export function range(stop: number): number[]
export function range(start: number, stop: number, step?: number): number[]
// any[]: a number[] rest would not accept the overload's optional step under strictFunctionTypes.
export function range(...args: any[]): number[] {
  if (args.length === 1)
    args.unshift(0)
  const [start, stop, step]: number[] = args
  const numbers: number[] = []
  for (let n = start; n < stop; n += step || 1)
    numbers.push(n)
  return numbers
}

export function move<T>(arr: T[], from: number, to: number) {
  const [item] = arr.splice(from, 1)
  arr.splice(to, 0, item)
  return arr
}

export function clampArrayRange(n: number, arr: readonly unknown[]) {
  return clamp(n, 0, arr.length - 1)
}

export function sample<T>(arr: T[], quantity: number) {
  return Array.from({ length: quantity }, () => arr[Math.round(Math.random() * (arr.length - 1))])
}

export function shuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[array[i], array[j]] = [array[j], array[i]]
  }
  return array
}

export function filterInPlace<T>(array: T[], predicate: (item: T, index: number, arr: T[]) => unknown) {
  for (let i = array.length - 1; i >= 0; i--) {
    if (!predicate(array[i], i, array))
      array.splice(i, 1)
  }
  return array
}
