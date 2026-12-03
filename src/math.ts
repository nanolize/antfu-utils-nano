export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

export function sum(...args: number[] | number[][]) {
  return (args as number[][]).flat().reduce((total, n) => total + n, 0)
}

export function lerp(min: number, max: number, t: number) {
  return min + (max - min) * clamp(t, 0, 1)
}

export function remap(n: number, inMin: number, inMax: number, outMin: number, outMax: number) {
  return lerp(outMin, outMax, (n - inMin) / (inMax - inMin))
}
