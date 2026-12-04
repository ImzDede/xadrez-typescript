import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Peca } from './Peca'

export class Bispo extends Peca {
  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 3
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.BISPO
  }

  lancesPseudoValidos(): Coordenada[] {
    return [
      ...this.retaRecursiva(1, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(1, -1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, -1, [], this.getCoordenada())
    ]
  }
}
