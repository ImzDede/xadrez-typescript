import p5 from 'p5'
import { Jogo } from '../engine/Jogo'
import { CorPeca, TipoPeca } from '../engine/types'
import { Cores } from './Cores'
import { ElementoDeInterface } from './ElementoDeInterface'
import type { TabuleiroInterface } from './TabuleiroInterface'

export class PromocaoInterface extends ElementoDeInterface {
  private readonly tipos: Array<TipoPeca | null>
  private readonly imagensPecas: p5.Image[][]
  private readonly direcao: number
  private readonly jogo: Jogo
  private readonly tabuleiroInterface: TabuleiroInterface
  private readonly cor: CorPeca

  constructor(
    x: number,
    y: number,
    tQuadrado: number,
    cor: CorPeca,
    jogo: Jogo,
    imagensPecas: p5.Image[][],
    tabuleiroInterface: TabuleiroInterface
  ) {
    super(x, y, tQuadrado)
    this.cor = cor
    this.tipos = [TipoPeca.DAMA, TipoPeca.TORRE, TipoPeca.BISPO, TipoPeca.CAVALO, null]
    this.imagensPecas = imagensPecas
    this.jogo = jogo
    this.direcao = cor === CorPeca.BRANCO ? 1 : -1
    this.tabuleiroInterface = tabuleiroInterface
  }

  private alturaHover(p: p5): number {
    const limiteSuperior = this.direcao === 1 ? this.y : this.y - 3.5 * this.w
    const limiteInferior = this.direcao === 1 ? this.y + 4.5 * this.w : this.y + this.w

    if (p.mouseX < this.x || p.mouseX >= this.x + this.w || p.mouseY < limiteSuperior || p.mouseY >= limiteInferior) {
      return -1
    }

    if (this.direcao === 1) {
      return Math.floor((p.mouseY - this.y) / this.w)
    }
    return Math.ceil((this.y - p.mouseY) / this.w)
  }

  draw(p: p5): void {
    p.rect(this.x, this.y, this.w, this.h)
    for (let i = 0; i < 5; i++) {
      if (i < 4) {
        p.fill(Cores.PROMOCAO_FUNDO)
        p.rect(this.x, this.y + i * this.w * this.direcao, this.w, this.w)
        p.image(this.imagensPecas[this.cor][this.tipos[i]!], this.x + 0.1 * this.w, this.y + 0.1 * this.w + i * this.w * this.direcao, this.w * 0.8, this.w * 0.8)
      } else {
        const fator = this.direcao === 1 ? 0 : -0.5
        p.fill(Cores.PROMOCAO_FUNDO_X)
        p.rect(this.x, this.y + (i + fator) * this.w * this.direcao, this.w, this.w / 2)
        p.textAlign(p.CENTER, p.CENTER)
        p.fill(Cores.PROMOCAO_X)
        p.textSize(this.w / 3)
        p.text('x', this.x + this.w / 2, this.y + (i + fator) * this.w * this.direcao + this.w / 4)
      }
    }

    const altura = this.alturaHover(p)
    if (altura !== -1) {
      p.fill(Cores.PROMOCAO_HOVER)
      if (altura < 4) {
        p.rect(this.x, this.y + altura * this.w * this.direcao, this.w, this.w)
      } else {
        const fator = this.direcao === 1 ? 0 : -0.5
        p.rect(this.x, this.y + (altura + fator) * this.w * this.direcao, this.w, this.w / 2)
      }
    }
  }

  mouseClicked(p: p5): void {
    const altura = this.alturaHover(p)
    if (altura !== -1) {
      this.jogo.realizarPromocao(this.tipos[altura])
      this.tabuleiroInterface.removerPromocaoInterface()
    }
  }
}
