import type { DeepMerge } from './types'
import { isObject, isPrimitive, notNullish } from './is'
import { randomStr } from './string'

export function objectMap<K extends string, V, NK extends string | number | symbol = K, NV = V>(obj: Record<K, V>, fn: (key: K, value: V) => [NK, NV] | undefined): Record<NK, NV> {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => fn(k as K, v as V)).filter(notNullish)) as Record<NK, NV>
}

export function isKeyOf<T extends object>(obj: T, k: keyof any): k is keyof T {
  return k in obj
}

export function objectKeys<T extends object>(obj: T) {
  return Object.keys(obj) as Array<`${keyof T & (string | number | boolean | null | undefined)}`>
}

export function objectEntries<T extends object>(obj: T) {
  return Object.entries(obj) as Array<[keyof T, T[keyof T]]>
}

const isPlain = (v: any) => isObject(v) && !Array.isArray(v)

// Mutates target. An undefined source ends the merge; other sources that do not match target are skipped.
function merge(withArray: boolean, target: any, sources: any[]) {
  for (const source of sources) {
    if (source === undefined)
      break
    if (withArray && Array.isArray(target) && Array.isArray(source))
      target.push(...source)
    if (!isPlain(target) || !isPlain(source))
      continue
    for (const key of Object.keys(source)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype')
        continue
      const value = source[key]
      const isArray = withArray && Array.isArray(value)
      if (isArray || isPlain(value)) {
        if (!target[key])
          target[key] = isArray ? [] : {}
        if (withArray || isPlain(target[key])) {
          merge(withArray, target[key], [value])
          continue
        }
      }
      target[key] = value
    }
  }
  return target
}

export function deepMerge<T extends object = object, S extends object = T>(target: T, ...sources: S[]): DeepMerge<T, S> {
  return merge(false, target, sources)
}

export function deepMergeWithArray<T extends object = object, S extends object = T>(target: T, ...sources: S[]): DeepMerge<T, S> {
  return merge(true, target, sources)
}

export function objectPick<O extends object, T extends keyof O>(obj: O, keys: T[], omitUndefined = false) {
  const picked = {} as Pick<O, T>
  keys.forEach((key) => {
    if (key in obj && !(omitUndefined && obj[key] === undefined))
      picked[key] = obj[key]
  })
  return picked
}

export function objectOmit<O extends object, T extends keyof O>(obj: O, keys: T[], omitUndefined = false) {
  return Object.fromEntries(Object.entries(obj).filter(([key, value]) =>
    !keys.includes(key as T) && !(omitUndefined && value === undefined))) as Omit<O, T>
}

export function clearUndefined<T extends object>(obj: T): T {
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined)
      delete (obj as any)[key]
  }
  return obj
}

export function hasOwnProperty<T>(obj: T, v: PropertyKey) {
  return obj != null && Object.prototype.hasOwnProperty.call(obj, v)
}

const ids = /* @__PURE__ */ new WeakMap<WeakKey, string>()

export function objectId(obj: WeakKey): string {
  if (isPrimitive(obj))
    return obj as unknown as string
  let id = ids.get(obj)
  if (!id)
    ids.set(obj, id = randomStr())
  return id
}
