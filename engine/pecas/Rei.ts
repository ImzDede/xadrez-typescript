import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Utils } from '../utilitarios/Utils'
import { Peca } from './Peca'

export class Rei extends Peca {
  private roqueMaior = true
  private roqueMenor = true

  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 0
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.REI
  }

  getRoqueMaior(): boolean {
    return this.roqueMaior
  }

  getRoqueMenor(): boolean {
    return this.roqueMenor
  }

  setRoqueMaior(roqueMaior: boolean): void {
    this.roqueMaior = roqueMaior
  }

  setRoqueMenor(roqueMenor: boolean): void {
    this.roqueMenor = roqueMenor
  }

  private lancesPadrao(): Coordenada[] {
    const lances: Coordenada[] = []
    const fatores = [
      [1, 0], [0, 1], [-1, 0], [0, -1],
      [1, -1], [-1, 1], [1, 1], [-1, -1]
    ]

    for (const [fatorX, fatorY] of fatores) {
      const x = this.getCoordenada().getX() + fatorX
      const y = this.getCoordenada().getY() + fatorY
      if (!Utils.dentroTabuleiro(x, y)) {
        continue
      }

      const peca = this.tabuleiro.getPeca(x, y)
      if (peca == null || peca.getCor() !== this.getCor()) {
        lances.push(new Coordenada(x, y))
      }
    }

    return lances
  }

  private coordenadasAmeacadas(coordenadas: Coordenada[]): boolean {
    for (const c of coordenadas) {
      const copiaTabuleiro = this.tabuleiro.copiar()
      const pecaCopiada = copiaTabuleiro.getPeca(this.getCoordenada())!
      copiaTabuleiro.simularMovimento(pecaCopiada, c)
      if (copiaTabuleiro.estaEmXeque(this.getCor())) {
        return true
      }
    }

    return false
  }

  private lancesRoque(): Coordenada[] {
    const lances: Coordenada[] = []

    if (this.tabuleiro.estaEmXeque(this.getCor())) {
      return lances
    }

    const y = this.getCoordenada().getY()
    if (this.roqueMaior) {
      const casas = [new Coordenada(1, y), new Coordenada(2, y), new Coordenada(3, y)]
      const ameacadas = [new Coordenada(2, y), new Coordenada(3, y)]
      if (casas.every(c => this.tabuleiro.getPeca(c) == null) && !this.coordenadasAmeacadas(ameacadas)) {
        lances.push(new Coordenada(2, y))
      }
    }

    if (this.roqueMenor) {
      const casas = [new Coordenada(5, y), new Coordenada(6, y)]
      const ameacadas = [new Coordenada(5, y), new Coordenada(6, y)]
      if (casas.every(c => this.tabuleiro.getPeca(c) == null) && !this.coordenadasAmeacadas(ameacadas)) {
        lances.push(new Coordenada(6, y))
      }
    }

    return lances
  }

  lancesPseudoValidos(): Coordenada[] {
    return this.lancesPadrao()
  }

  lancesValidos(): Coordenada[] {
    return [...super.lancesValidos(), ...this.lancesRoque()]
  }
}
