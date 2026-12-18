import type { Plugin } from 'vite'
export const QUIET: boolean
export function quietColor(r: number, g: number, b: number): [number, number, number] | null
export function quietText(src: string): string
export function quietPalette(): Plugin
