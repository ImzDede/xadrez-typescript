import { Coordenada } from '../Coordenada'
import { InfoTabuleiroEHistorico, TipoPeca, TipoRoque, TipoXeque } from '../types'
import { Utils } from '../utilitarios/Utils'

export class LanceRealizado {
  private readonly peca: TipoPeca
  private readonly pecaCapturada: TipoPeca | null
  private readonly coordOrigem: Coordenada
  private readonly coordDestino: Coordenada
  private readonly informarColuna: boolean
  private readonly informarLinha: boolean
  private readonly tipoXeque: TipoXeque | null
  private readonly passant: boolean
  private readonly promocao: TipoPeca | null
  private readonly tipoRoque: TipoRoque | null
  private readonly notacao: string

  constructor(infoTabuleiro: InfoTabuleiroEHistorico, tipoXeque: TipoXeque | null, promocao: TipoPeca | null) {
    this.peca = infoTabuleiro.peca
    this.pecaCapturada = infoTabuleiro.pecaCapturada
    this.coordOrigem = infoTabuleiro.coordOrigem
    this.coordDestino = infoTabuleiro.coordDestino
    this.informarColuna = infoTabuleiro.informarColuna
    this.informarLinha = infoTabuleiro.informarLinha
    this.passant = infoTabuleiro.passant
    this.tipoRoque = infoTabuleiro.tipoRoque
    this.tipoXeque = tipoXeque
    this.promocao = promocao
    this.notacao = this.gerarNotacao()
  }

  getNotacao(): string {
    return this.notacao
  }

  getCoordOrigem(): Coordenada {
    return this.coordOrigem
  }

  getCoordDestino(): Coordenada {
    return this.coordDestino
  }

  getPecaCapturada(): TipoPeca | null {
    return this.pecaCapturada
  }

  getPromocao(): TipoPeca | null {
    return this.promocao
  }

  private gerarNotacao(): string {
    if (this.tipoRoque != null) {
      return this.tipoRoque === TipoRoque.MAIOR ? 'O-O-O' : 'O-O'
    }

    let notacao = ''
    if (this.peca !== TipoPeca.PEAO) {
      notacao += Utils.charParaTipoPeca(this.peca)
    }
    if (this.informarColuna) {
      notacao += this.coordOrigem.getColunaNotacao()
    }
    if (this.informarLinha) {
      notacao += this.coordOrigem.getLinhaNotacao()
    }
    if (this.passant) {
      notacao += `${this.coordOrigem.getColunaNotacao()}x`
    } else if (this.pecaCapturada != null) {
      if (this.peca === TipoPeca.PEAO) {
        notacao += this.coordOrigem.getColunaNotacao()
      }
      notacao += 'x'
    }
    notacao += this.coordDestino.getNotacao()
    if (this.promocao != null) {
      notacao += `=${Utils.charParaTipoPeca(this.promocao)}`
    }
    if (this.tipoXeque != null) {
      notacao += this.tipoXeque === TipoXeque.XEQUE ? '+' : '#'
    }
    if (this.passant) {
      notacao += ' e.p.'
    }

    return notacao
  }
}
