import { isObject } from './is'

export function slash(str: string) {
  return str.replace(/\\/g, '/')
}

export function ensurePrefix(prefix: string, str: string) {
  return str.startsWith(prefix) ? str : prefix + str
}

export function ensureSuffix(suffix: string, str: string) {
  return str.endsWith(suffix) ? str : str + suffix
}

export function template(str: string, object: Record<string | number, any>, fallback?: string | ((key: string) => string)): string
export function template(str: string, ...args: (string | number | bigint | undefined | null)[]): string
export function template(str: string, ...args: any[]): string {
  const [vars, fallback] = args
  // Tests args[0] rather than vars so that vars stays `any` for the lookup.
  return isObject(args[0])
    ? str.replace(/\{(\w+)\}/g, (_, key) => vars[key] || ((typeof fallback === 'function' ? fallback(key) : fallback) ?? key))
    : str.replace(/\{(\d+)\}/g, (_, key) => args[Number(key)])
}

export function randomStr(size = 16, dict = 'useandom-26T198340PX75pxJACKVERYMINDBUSHWOLF_GQZbfghjklqvwyzrict') {
  let id = ''
  while (size--)
    id += dict[(Math.random() * dict.length) | 0]
  return id
}

export function capitalize(str: string): string {
  return str[0].toUpperCase() + str.slice(1).toLowerCase()
}

export function unindent(str: TemplateStringsArray | string) {
  const lines = (typeof str === 'string' ? str : str[0]).split('\n')
  let indent = Infinity
  let start = lines.length
  let end = 0
  lines.forEach((line, i) => {
    const column = line.search(/\S/)
    if (column < 0)
      return
    indent = Math.min(indent, column)
    start = Math.min(start, i)
    end = i + 1
  })
  return lines.slice(start, end).map(line => line.slice(indent)).join('\n')
}
