import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Peca } from './Peca'

export class Torre extends Peca {
  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 5
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.TORRE
  }

  lancesPseudoValidos(): Coordenada[] {
    return [
      ...this.retaRecursiva(0, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(1, 0, [], this.getCoordenada()),
      ...this.retaRecursiva(0, -1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, 0, [], this.getCoordenada())
    ]
  }
}
