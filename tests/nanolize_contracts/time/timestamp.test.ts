import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { timestamp } from '../../../src/index'

describe('timestamp', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns the current time as milliseconds since the Unix epoch', () => {
    vi.setSystemTime(new Date('2024-01-02T03:04:05.678Z'))
    expect(timestamp()).toBe(1704164645678)
  })

  it('keeps millisecond precision instead of rounding to seconds', () => {
    vi.setSystemTime(1700000000001)
    expect(timestamp()).toBe(1700000000001)
    vi.setSystemTime(1700000000999)
    expect(timestamp()).toBe(1700000000999)
  })

  it('returns 0 at the Unix epoch', () => {
    vi.setSystemTime(0)
    expect(timestamp()).toBe(0)
  })

  it('returns 1 one millisecond after the Unix epoch', () => {
    vi.setSystemTime(1)
    expect(timestamp()).toBe(1)
  })

  it('returns the largest time a Date can hold', () => {
    vi.setSystemTime(8640000000000000)
    expect(timestamp()).toBe(8640000000000000)
  })

  it('returns a plain number', () => {
    vi.setSystemTime(1234567890123)
    const value = timestamp()
    expect(typeof value).toBe('number')
    expect(Number.isInteger(value)).toBe(true)
    expect(value).toBe(1234567890123)
  })

  it('returns the same value while the clock does not move', () => {
    vi.setSystemTime(1600000000000)
    expect(timestamp()).toBe(1600000000000)
    expect(timestamp()).toBe(1600000000000)
  })

  it('follows the clock as it advances between calls', () => {
    vi.setSystemTime(1600000000000)
    expect(timestamp()).toBe(1600000000000)
    vi.advanceTimersByTime(1)
    expect(timestamp()).toBe(1600000000001)
    vi.advanceTimersByTime(999)
    expect(timestamp()).toBe(1600000001000)
    vi.advanceTimersByTime(60 * 60 * 1000)
    expect(timestamp()).toBe(1600003601000)
  })

  it('follows the clock when it is set back to an earlier time', () => {
    vi.setSystemTime(1600000000000)
    expect(timestamp()).toBe(1600000000000)
    vi.setSystemTime(946684800000)
    expect(timestamp()).toBe(946684800000)
    vi.advanceTimersByTime(250)
    expect(timestamp()).toBe(946684800250)
  })

  it('reads the clock at the time of the call inside a scheduled callback', () => {
    vi.setSystemTime(1500000000000)
    const seen: number[] = []
    setTimeout(() => seen.push(timestamp()), 100)
    setTimeout(() => seen.push(timestamp()), 350)
    expect(seen).toEqual([])
    vi.advanceTimersByTime(100)
    expect(seen).toEqual([1500000000100])
    vi.runAllTimers()
    expect(seen).toEqual([1500000000100, 1500000000350])
  })
})
