import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Peca } from './Peca'

export class Dama extends Peca {
  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 9
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.DAMA
  }

  lancesPseudoValidos(): Coordenada[] {
    return [
      ...this.retaRecursiva(1, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(1, -1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, -1, [], this.getCoordenada()),
      ...this.retaRecursiva(0, 1, [], this.getCoordenada()),
      ...this.retaRecursiva(1, 0, [], this.getCoordenada()),
      ...this.retaRecursiva(0, -1, [], this.getCoordenada()),
      ...this.retaRecursiva(-1, 0, [], this.getCoordenada())
    ]
  }
}
