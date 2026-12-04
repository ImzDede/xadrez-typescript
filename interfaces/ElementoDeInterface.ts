import p5 from 'p5'

export abstract class ElementoDeInterface {
  protected x: number
  protected y: number
  protected w: number
  protected h: number

  constructor(x: number, y: number, tamanho: number)
  constructor(x: number, y: number, w: number, h: number)
  constructor(x: number, y: number, w: number, h?: number) {
    this.x = x
    this.y = y
    this.w = w
    this.h = h!
  }

  abstract draw(p: p5): void
  abstract mouseClicked(p: p5): void
}
