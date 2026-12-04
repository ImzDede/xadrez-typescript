import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Utils } from '../utilitarios/Utils'
import { Peca } from './Peca'

export class Cavalo extends Peca {
  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 3
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.CAVALO
  }

  private lancesRoque(): Coordenada[] {
    return []
  }

  lancesPseudoValidos(): Coordenada[] {
    const fatores = [
      [1, 2], [2, 1], [-1, 2], [2, -1],
      [1, -2], [-2, 1], [-1, -2], [-2, -1]
    ]
    const lances: Coordenada[] = []

    for (const [fatorX, fatorY] of fatores) {
      const c = new Coordenada(
        this.getCoordenada().getX() + fatorX,
        this.getCoordenada().getY() + fatorY
      )
      if (Utils.dentroTabuleiro(c)) {
        const peca = this.tabuleiro.getPeca(c)
        if (peca == null || peca.getCor() !== this.getCor()) {
          lances.push(c)
        }
      }
    }

    lances.push(...this.lancesRoque())
    return lances
  }
}
