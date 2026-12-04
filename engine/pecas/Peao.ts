import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Utils } from '../utilitarios/Utils'
import { Peca } from './Peca'

export class Peao extends Peca {
  constructor(cor: CorPeca, coordenada: Coordenada, tabuleiro: Tabuleiro) {
    super(cor, coordenada, tabuleiro)
  }

  getPontuacao(): number {
    return 1
  }

  getTipoPeca(): TipoPeca {
    return TipoPeca.PEAO
  }

  getDirecao(): number {
    return this.getCor() === CorPeca.PRETO ? 1 : -1
  }

  getYInicial(): number {
    return this.getCor() === CorPeca.PRETO ? 1 : 6
  }

  private lancesAndarFrente(): Coordenada[] {
    const lances: Coordenada[] = []
    const direcao = this.getDirecao()
    const cCasaFrente = new Coordenada(
      this.getCoordenada().getX(),
      this.getCoordenada().getY() + direcao
    )

    if (this.tabuleiro.getPeca(cCasaFrente) == null) {
      lances.push(cCasaFrente)
      if (this.getYInicial() === this.getCoordenada().getY()) {
        const cDuasCasaFrente = new Coordenada(
          this.getCoordenada().getX(),
          this.getCoordenada().getY() + direcao * 2
        )
        if (this.tabuleiro.getPeca(cDuasCasaFrente) == null) {
          lances.push(cDuasCasaFrente)
        }
      }
    }

    return lances
  }

  private lancesComerDiagonal(): Coordenada[] {
    const lances: Coordenada[] = []
    const direcao = this.getDirecao()
    const diagonais = [
      new Coordenada(this.getCoordenada().getX() - 1, this.getCoordenada().getY() + direcao),
      new Coordenada(this.getCoordenada().getX() + 1, this.getCoordenada().getY() + direcao)
    ]
    const passant = this.tabuleiro.getPassant()

    for (const d of diagonais) {
      if (!Utils.dentroTabuleiro(d)) {
        continue
      }

      const peca = this.tabuleiro.getPeca(d)
      if (peca != null && peca.getCor() !== this.getCor()) {
        lances.push(d)
      }

      if (passant != null && Utils.coordenadasIguais(passant, d)) {
        lances.push(d)
      }
    }

    return lances
  }

  lancesPseudoValidos(): Coordenada[] {
    return [...this.lancesAndarFrente(), ...this.lancesComerDiagonal()]
  }
}
