/** glass.js 的类型说明：TypeScript 项目把两个文件放在一起即可 */
export type ThemeMode = 'light' | 'dark' | 'system'
export interface OriginRect {
  left: number
  top: number
  width: number
  height: number
}
type Cleanup = () => void

export function getTheme(): ThemeMode
export function setTheme(mode: ThemeMode): void
export function initTheme(): Cleanup
export function detectLowSpec(): boolean
export function trackKeyboard(): Cleanup
export function bindSlider(input: HTMLInputElement): Cleanup
export function bindDock(dock: HTMLElement): Cleanup
export function placeMenu(menu: HTMLElement, anchor: Element | { x: number; y: number }, gap?: number): void
export function openMenu(
  menu: HTMLElement,
  anchor: Element | { x: number; y: number },
  onClose?: () => void,
): Cleanup
export function expandFrom(panel: HTMLElement, origin: OriginRect | null): Promise<unknown>
export function collapseTo(panel: HTMLElement, origin: OriginRect | null): Promise<unknown>
export function toast(
  text: string,
  options?: { action?: string; onAction?: () => void; duration?: number },
): Cleanup
