import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Utils } from '../utilitarios/Utils'

export abstract class Peca {
  private readonly cor: CorPeca
  private coordenada: Coordenada
  protected tabuleiro: Tabuleiro

  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    this.cor = cor
    this.coordenada = coordenada
    this.tabuleiro = tabuleiro
  }

  getCoordenada(): Coordenada {
    return this.coordenada
  }

  setCoordenada(coordenada: Coordenada): void
  setCoordenada(x: number, y: number): void
  setCoordenada(coordenadaOuX: Coordenada | number, y?: number): void {
    this.coordenada = coordenadaOuX instanceof Coordenada
      ? coordenadaOuX
      : new Coordenada(coordenadaOuX, y!)
  }

  getCor(): CorPeca {
    return this.cor
  }

  abstract getPontuacao(): number

  abstract getTipoPeca(): TipoPeca

  abstract lancesPseudoValidos(): Coordenada[]

  lancesValidos(): Coordenada[] {
    const lancesValidos: Coordenada[] = []
    const lancesPseudoValidos = this.lancesPseudoValidos()

    for (const c of lancesPseudoValidos) {
      const copiaTabuleiro = this.tabuleiro.copiar()
      const pecaCopiada = copiaTabuleiro.getPeca(this.coordenada)!
      copiaTabuleiro.simularMovimento(pecaCopiada, c)
      if (!copiaTabuleiro.estaEmXeque(this.cor)) {
        lancesValidos.push(c)
      }
    }

    return lancesValidos
  }

  protected retaRecursiva(
    fatorX: number,
    fatorY: number,
    listaCoord: Coordenada[],
    coordAnterior: Coordenada
  ): Coordenada[] {
    const proximaCoordenada = new Coordenada(
      coordAnterior.getX() + fatorX,
      coordAnterior.getY() + fatorY
    )

    if (!Utils.dentroTabuleiro(proximaCoordenada)) {
      return listaCoord
    }

    const peca = this.tabuleiro.getPeca(proximaCoordenada)
    if (peca != null) {
      if (peca.getCor() !== this.getCor()) {
        listaCoord.push(proximaCoordenada)
      }
      return listaCoord
    }

    listaCoord.push(proximaCoordenada)
    return this.retaRecursiva(fatorX, fatorY, listaCoord, proximaCoordenada)
  }
}
