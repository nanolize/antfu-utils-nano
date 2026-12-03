export function assert(condition: boolean, message: string): asserts condition {
  if (!condition)
    throw new Error(message)
}

export const toString = (v: any) => Object.prototype.toString.call(v)

export function getTypeName(v: any) {
  if (v === null)
    return 'null'
  return typeof v === 'object' || typeof v === 'function' ? toString(v).slice(8, -1).toLowerCase() : typeof v
}

export function noop() {}

export const isDef = <T = any>(val?: T): val is T => typeof val !== 'undefined'
export const isBoolean = (val: any): val is boolean => typeof val === 'boolean'
export const isFunction = <T extends Function>(val: any): val is T => typeof val === 'function'
export const isNumber = (val: any): val is number => typeof val === 'number'
export const isString = (val: unknown): val is string => typeof val === 'string'
export const isObject = (val: any): val is object => toString(val) === '[object Object]'
export const isUndefined = (val: any): val is undefined => toString(val) === '[object Undefined]'
export const isNull = (val: any): val is null => toString(val) === '[object Null]'
export const isRegExp = (val: any): val is RegExp => toString(val) === '[object RegExp]'
export const isDate = (val: any): val is Date => toString(val) === '[object Date]'

export function isPrimitive(val: any): val is string | number | boolean | symbol | bigint | null | undefined {
  return !val || Object(val) !== val
}

// @ts-expect-error no DOM lib
export const isWindow = (val: any): boolean => typeof window !== 'undefined' && toString(val) === '[object Window]'
// @ts-expect-error no DOM lib
export const isBrowser = typeof window !== 'undefined'

export function notNullish<T>(v: T | null | undefined): v is NonNullable<T> {
  return v != null
}

export function noNull<T>(v: T | null): v is Exclude<T, null> {
  return v !== null
}

export function notUndefined<T>(v: T): v is Exclude<T, undefined> {
  return v !== undefined
}

export function isTruthy<T>(v: T): v is NonNullable<T> {
  return Boolean(v)
}

export function isDeepEqual(value1: any, value2: any): boolean {
  const type = getTypeName(value1)
  if (type !== getTypeName(value2))
    return false
  if (type === 'array')
    return value1.length === value2.length && value1.every((item: any, i: number) => isDeepEqual(item, value2[i]))
  if (type === 'object') {
    const keys = Object.keys(value1)
    return keys.length === Object.keys(value2).length && keys.every(key => isDeepEqual(value1[key], value2[key]))
  }
  return Object.is(value1, value2)
}
