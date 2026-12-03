import type { Fn, Nullable } from './types'

export function batchInvoke(functions: Nullable<Fn>[]) {
  functions.forEach(fn => fn && fn())
}

export function invoke<T>(fn: () => T): T {
  return fn()
}

export function tap<T>(value: T, callback: (value: T) => void): T {
  callback(value)
  return value
}

export const timestamp = () => Date.now()
