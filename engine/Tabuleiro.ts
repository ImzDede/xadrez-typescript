import { Coordenada } from './Coordenada'
import { CorPeca, InfoTabuleiroEHistorico, InformarColunaLinha, MatrizPecaTipoCorEDireitosRoque, MatrizTabuleiroReis, PecaTipoCor, TipoPeca, TipoRoque } from './types'
import { Utils } from './utilitarios/Utils'
import { Bispo } from './pecas/Bispo'
import { Cavalo } from './pecas/Cavalo'
import { Dama } from './pecas/Dama'
import { Peao } from './pecas/Peao'
import { Peca } from './pecas/Peca'
import { Rei } from './pecas/Rei'
import { Torre } from './pecas/Torre'

export class Tabuleiro {
  private matriz: Array<Array<Peca | null>>
  private reiBranco!: Rei
  private reiPreto!: Rei
  private passant: Coordenada | null

  constructor()

  constructor(
    matrizPecasTipoCor: Array<Array<PecaTipoCor | null>>,
    direitosRoque: boolean[][],
    passant: Coordenada | null
  )

  constructor(
    matrizPecasTipoCor?: Array<Array<PecaTipoCor | null>>,
    direitosRoque?: boolean[][],
    passant?: Coordenada | null
  ) {
    if (matrizPecasTipoCor === undefined) {
      this.matriz = this.gerarMatrizInicial()
      this.reiBranco = new Rei(CorPeca.BRANCO, new Coordenada(4, 7), this)
      this.reiPreto = new Rei(CorPeca.PRETO, new Coordenada(4, 0), this)
      this.matriz[4][7] = this.reiBranco
      this.matriz[4][0] = this.reiPreto
      this.passant = null
      return
    }

    const matrizTabuleiroReis = this.matrizPecasTipoCorParaMatrizTabuleiroReis(matrizPecasTipoCor)
    this.matriz = matrizTabuleiroReis.matrizPecas
    this.reiBranco = matrizTabuleiroReis.reiBranco
    this.reiPreto = matrizTabuleiroReis.reiPreto

    this.reiBranco.setRoqueMaior(direitosRoque![CorPeca.BRANCO][TipoRoque.MAIOR])
    this.reiBranco.setRoqueMenor(direitosRoque![CorPeca.BRANCO][TipoRoque.MENOR])
    this.reiPreto.setRoqueMaior(direitosRoque![CorPeca.PRETO][TipoRoque.MAIOR])
    this.reiPreto.setRoqueMenor(direitosRoque![CorPeca.PRETO][TipoRoque.MENOR])
    this.passant = passant!
  }

  private matrizPecasTipoCorParaMatrizTabuleiroReis(
    matrizPecasTipoCor: Array<Array<PecaTipoCor | null>>
  ): MatrizTabuleiroReis {
    const matriz = Array.from({ length: 8 }, () => Array<Peca | null>(8).fill(null))
    let reiBranco: Rei | null = null
    let reiPreto: Rei | null = null

    for (let i = 0; i < matrizPecasTipoCor.length; i++) {
      for (let j = 0; j < matrizPecasTipoCor[i].length; j++) {
        const tipoCor = matrizPecasTipoCor[i][j]
        if (tipoCor == null) {
          matriz[i][j] = null
          continue
        }

        const peca = Utils.criarPeca(
          tipoCor.tipoPeca,
          tipoCor.corPeca,
          new Coordenada(i, j),
          this
        )
        matriz[i][j] = peca

        if (peca instanceof Rei) {
          if (peca.getCor() === CorPeca.BRANCO) {
            if (reiBranco != null) {
              throw new Error('Não é possível cadastrar dois reis de mesma cor')
            }
            reiBranco = peca
          } else {
            if (reiPreto != null) {
              throw new Error('Não é possível cadastrar dois reis de mesma cor')
            }
            reiPreto = peca
          }
        }
      }
    }

    if (reiBranco == null || reiPreto == null) {
      throw new Error('Não é possível gerar um tabuleiro sem Reis')
    }

    return { matrizPecas: matriz, reiBranco, reiPreto }
  }

  private gerarMatrizInicial(): Array<Array<Peca | null>> {
    const matriz: Array<Array<Peca | null>> = []

    for (let x = 0; x < 8; x++) {
      matriz[x] = []
      for (let y = 0; y < 8; y++) {
        if (y === 0 || y === 7) {
          const cor = y === 0 ? CorPeca.PRETO : CorPeca.BRANCO
          switch (x) {
            case 0:
            case 7:
              matriz[x][y] = new Torre(cor, new Coordenada(x, y), this)
              break
            case 1:
            case 6:
              matriz[x][y] = new Cavalo(cor, new Coordenada(x, y), this)
              break
            case 2:
            case 5:
              matriz[x][y] = new Bispo(cor, new Coordenada(x, y), this)
              break
            case 3:
              matriz[x][y] = new Dama(cor, new Coordenada(x, y), this)
              break
            case 4:
              matriz[x][y] = null
              break
          }
        } else if (y === 1 || y === 6) {
          const cor = y === 1 ? CorPeca.PRETO : CorPeca.BRANCO
          matriz[x][y] = new Peao(cor, new Coordenada(x, y), this)
        } else {
          matriz[x][y] = null
        }
      }
    }

    return matriz
  }

  getMatriz(): Array<Array<Peca | null>> {
    return this.matriz
  }

  getPassant(): Coordenada | null {
    return this.passant
  }

  getRei(cor: CorPeca): Rei {
    return cor === CorPeca.PRETO ? this.reiPreto : this.reiBranco
  }

  getPeca(x: number, y: number): Peca | null
  getPeca(coordenada: Coordenada): Peca | null
  getPeca(xOuCoordenada: number | Coordenada, y?: number): Peca | null {
    if (xOuCoordenada instanceof Coordenada) {
      return this.matriz[xOuCoordenada.getX()][xOuCoordenada.getY()]
    }
    return this.matriz[xOuCoordenada][y!]
  }

  estaEmXeque(cor: CorPeca): boolean {
    const rei = this.getRei(cor)
    const lancesPseudoValidos = this.todosLancesPseudoValidos(Utils.corInversa(cor))
    return lancesPseudoValidos.some(c => Utils.coordenadasIguais(c, rei.getCoordenada()))
  }

  todosLancesPseudoValidos(cor: CorPeca): Coordenada[] {
    const lances: Coordenada[] = []
    for (const peca of this.pecasPorCor(cor)) {
      lances.push(...peca.lancesPseudoValidos())
    }
    return lances
  }

  todosLancesValidos(cor: CorPeca): Coordenada[]
  todosLancesValidos(pecas: Peca[]): Coordenada[]
  todosLancesValidos(corOuPecas: CorPeca | Peca[]): Coordenada[] {
    const pecas = Array.isArray(corOuPecas)
      ? corOuPecas
      : this.pecasPorCor(corOuPecas)
    const lances: Coordenada[] = []
    for (const peca of pecas) {
      lances.push(...peca.lancesValidos())
    }
    return lances
  }

  pecasPorCor(cor: CorPeca): Peca[] {
    const pecas: Peca[] = []
    for (const coluna of this.matriz) {
      for (const peca of coluna) {
        if (peca != null && peca.getCor() === cor) {
          pecas.push(peca)
        }
      }
    }
    return pecas
  }

  simularMovimento(p: Peca, cDestino: Coordenada): void {
    const origem = p.getCoordenada()
    this.matriz[origem.getX()][origem.getY()] = null
    this.matriz[cDestino.getX()][cDestino.getY()] = p
    p.setCoordenada(new Coordenada(cDestino.getX(), cDestino.getY()))
    this.comerPeaoEnPassant(p, cDestino)
  }

  moverPeca(p: Peca, cDestino: Coordenada): InfoTabuleiroEHistorico {
    const cOrigem = new Coordenada(p.getCoordenada().getX(), p.getCoordenada().getY())
    const cL = this.checarAmbiguidade(p, cOrigem, cDestino)
    const pecaCapturada = this.matriz[cDestino.getX()][cDestino.getY()]

    this.matriz[p.getCoordenada().getX()][p.getCoordenada().getY()] = null
    this.matriz[cDestino.getX()][cDestino.getY()] = p
    p.setCoordenada(cDestino)

    const tipoRoque = this.moverTorreRoque(p, cOrigem, cDestino)
    this.atualizarDireitoRoque(p, cOrigem, pecaCapturada, cDestino)
    const passant = this.comerPeaoEnPassant(p, cDestino)
    this.cadastrarPassant(p, cOrigem, cDestino)

    const tipoPecaCapturada = passant ? TipoPeca.PEAO : pecaCapturada?.getTipoPeca() ?? null

    return {
      peca: p.getTipoPeca(),
      coordOrigem: cOrigem,
      pecaCapturada: tipoPecaCapturada,
      coordDestino: cDestino,
      informarColuna: cL.informarColuna,
      informarLinha: cL.informarLinha,
      passant,
      tipoRoque
    }
  }

  private checarAmbiguidade(p: Peca, cOrigem: Coordenada, cDestino: Coordenada): InformarColunaLinha {
    const pecasDestinoIgual: Peca[] = []
    for (const outraPeca of this.pecasPorCor(p.getCor())) {
      if (outraPeca.getTipoPeca() !== p.getTipoPeca() || outraPeca === p) {
        continue
      }

      if (outraPeca.lancesValidos().some(c => Utils.coordenadasIguais(c, cDestino))) {
        pecasDestinoIgual.push(outraPeca)
      }
    }

    if (pecasDestinoIgual.length === 0) {
      return { informarColuna: false, informarLinha: false }
    }

    let colunaIgual = false
    let linhaIgual = false
    for (const outraPeca of pecasDestinoIgual) {
      const c = outraPeca.getCoordenada()
      if (c.getX() === cOrigem.getX()) {
        colunaIgual = true
      }
      if (c.getY() === cOrigem.getY()) {
        linhaIgual = true
      }
    }

    if (colunaIgual) {
      return { informarColuna: linhaIgual, informarLinha: true }
    }
    return { informarColuna: true, informarLinha: false }
  }

  private atualizarDireitoRoque(
    pMovimentada: Peca,
    cOrigem: Coordenada,
    pCapturada: Peca | null,
    cDestino: Coordenada
  ): void {
    if (pMovimentada instanceof Rei) {
      pMovimentada.setRoqueMenor(false)
      pMovimentada.setRoqueMaior(false)
    }

    this.auxiliarAtualizarDireitoRoqueTorre(pMovimentada, cOrigem)
    if (pCapturada != null) {
      this.auxiliarAtualizarDireitoRoqueTorre(pCapturada, cDestino)
    }
  }

  private auxiliarAtualizarDireitoRoqueTorre(p: Peca, c: Coordenada): void {
    if (!(p instanceof Torre)) {
      return
    }

    const rei = this.getRei(p.getCor())
    const yInicial = p.getCor() === CorPeca.PRETO ? 0 : 7
    if (rei.getRoqueMaior() && Utils.coordenadasIguais(new Coordenada(0, yInicial), c)) {
      rei.setRoqueMaior(false)
    }
    if (rei.getRoqueMenor() && Utils.coordenadasIguais(new Coordenada(7, yInicial), c)) {
      rei.setRoqueMenor(false)
    }
  }

  private moverTorreRoque(p: Peca, cOrigem: Coordenada, cDestino: Coordenada): TipoRoque | null {
    if (!(p instanceof Rei)) {
      return null
    }

    const y = p.getCor() === CorPeca.PRETO ? 0 : 7
    if (!Utils.coordenadasIguais(cOrigem, new Coordenada(4, y))) {
      return null
    }

    if (p.getRoqueMaior() && Utils.coordenadasIguais(cDestino, new Coordenada(2, y))) {
      const torre = this.getPeca(0, y)!
      this.matriz[0][y] = null
      this.matriz[3][y] = torre
      torre.setCoordenada(3, y)
      return TipoRoque.MAIOR
    }

    if (p.getRoqueMenor() && Utils.coordenadasIguais(cDestino, new Coordenada(6, y))) {
      const torre = this.getPeca(7, y)!
      this.matriz[7][y] = null
      this.matriz[5][y] = torre
      torre.setCoordenada(5, y)
      return TipoRoque.MENOR
    }

    return null
  }

  private comerPeaoEnPassant(p: Peca, cDestino: Coordenada): boolean {
    if (this.passant != null && p instanceof Peao && Utils.coordenadasIguais(cDestino, this.passant)) {
      this.matriz[cDestino.getX()][cDestino.getY() - p.getDirecao()] = null
      return true
    }
    return false
  }

  private cadastrarPassant(p: Peca, cOrigem: Coordenada, cDestino: Coordenada): void {
    if (p instanceof Peao) {
      const direcao = p.getDirecao()
      if (cOrigem.getY() === p.getYInicial() && cOrigem.getY() + 2 * direcao === cDestino.getY()) {
        this.passant = new Coordenada(cOrigem.getX(), cOrigem.getY() + direcao)
      } else {
        this.passant = null
      }
    } else {
      this.passant = null
    }
  }

  copiar(): Tabuleiro {
    const copia = new Tabuleiro()
    copia.matriz = Array.from(
      { length: 8 },
      () => Array<Peca | null>(8).fill(null)
    )

    for (let x = 0; x < 8; x++) {
      for (let y = 0; y < 8; y++) {
        const peca = this.matriz[x][y]
        if (peca == null) {
          continue
        }

        const pecaCopia = this.copiarPeca(peca, copia)
        copia.matriz[x][y] = pecaCopia
        if (pecaCopia instanceof Rei) {
          if (pecaCopia.getCor() === CorPeca.BRANCO) {
            copia.reiBranco = pecaCopia
          } else {
            copia.reiPreto = pecaCopia
          }
        }
      }
    }

    if (this.passant != null) {
      copia.passant = new Coordenada(this.passant.getX(), this.passant.getY())
    }

    return copia
  }

  private copiarPeca(peca: Peca, destino: Tabuleiro): Peca {
    const coordenada = new Coordenada(peca.getCoordenada().getX(), peca.getCoordenada().getY())
    const copia = Utils.criarPeca(peca.getTipoPeca(), peca.getCor(), coordenada, destino)

    if (peca instanceof Rei && copia instanceof Rei) {
      copia.setRoqueMaior(peca.getRoqueMaior())
      copia.setRoqueMenor(peca.getRoqueMenor())
    }

    return copia
  }

}
