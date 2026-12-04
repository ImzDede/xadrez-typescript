import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, MatrizPecaTipoCorEDireitosRoque, PecaTipoCor, TipoPeca, TipoRoque } from '../types'
import { Utils } from '../utilitarios/Utils'

export class InstanteDoJogo {
  private readonly matrizPecasTipoCor: Array<Array<PecaTipoCor | null>>
  private readonly jogadorDaVez: CorPeca
  private readonly direitosRoque: boolean[][]
  private readonly passant: Coordenada | null
  private readonly passantPodeSerRealizado: boolean
  private readonly contadorMeioLances: number
  private readonly contadorLances: number
  private readonly codigoFen: string

  constructor(
    matrizTabuleiro: Array<Array<import('../pecas/Peca').Peca | null>>,
    jogadorDaVez: CorPeca,
    passant: Coordenada | null,
    contadorMeioLances: number,
    contadorLances: number
  )
  constructor(codigoFen: string)
  constructor(
    matrizOuFen: Array<Array<import('../pecas/Peca').Peca | null>> | string,
    jogadorDaVez?: CorPeca,
    passant?: Coordenada | null,
    contadorMeioLances?: number,
    contadorLances?: number
  ) {
    if (typeof matrizOuFen === 'string') {
      if (!Utils.fenValido(matrizOuFen)) {
        throw new Error('Fen inválido')
      }

      const partesFen = matrizOuFen.split(' ')
      this.matrizPecasTipoCor = InstanteDoJogo.matrizPecasTipoCorPorFen(partesFen[0])
      this.jogadorDaVez = partesFen[1] === 'w' ? CorPeca.BRANCO : CorPeca.PRETO
      this.direitosRoque = this.direitosRoqueFen(partesFen[2])
      this.passant = partesFen[3] === '-' ? null : new Coordenada(partesFen[3])
      this.contadorMeioLances = Number(partesFen[4])
      this.contadorLances = Number(partesFen[5])
      this.codigoFen = matrizOuFen
    } else {
      const matrizPecaTipoCorEDireitosRoque = this.matrizTabuleiroParaMatrizTipoCorEDireitosRoque(matrizOuFen)
      this.matrizPecasTipoCor = matrizPecaTipoCorEDireitosRoque.matrizPecaTipoCor
      this.direitosRoque = matrizPecaTipoCorEDireitosRoque.direitosRoque
      this.jogadorDaVez = jogadorDaVez!
      this.passant = passant!
      this.contadorMeioLances = contadorMeioLances!
      this.contadorLances = contadorLances!
      this.codigoFen = `${this.getFenPecas()} ${this.getFenJogadorDaVez()} ${this.getFenDireitosRoques()} ${this.getFenPassant()} ${this.contadorMeioLances} ${this.contadorLances}`
    }

    this.passantPodeSerRealizado = this.calcularPassantPodeSerRealizado()
  }

  private matrizTabuleiroParaMatrizTipoCorEDireitosRoque(
    matrizTabuleiro: Array<Array<import('../pecas/Peca').Peca | null>>
  ): MatrizPecaTipoCorEDireitosRoque {
    const matrizPecaTipoCor: Array<Array<PecaTipoCor | null>> = matrizTabuleiro.map(coluna => coluna.map(peca => {
      if (peca == null) {
        return null
      }
      return { tipoPeca: peca.getTipoPeca(), corPeca: peca.getCor() }
    }))
    const direitosRoque = [
      [false, false],
      [false, false]
    ]

    for (const coluna of matrizTabuleiro) {
      for (const peca of coluna) {
        if (peca?.getTipoPeca() === TipoPeca.REI) {
          const rei = peca as import('../pecas/Rei').Rei
          direitosRoque[rei.getCor()][TipoRoque.MAIOR] = rei.getRoqueMaior()
          direitosRoque[rei.getCor()][TipoRoque.MENOR] = rei.getRoqueMenor()
        }
      }
    }

    return { matrizPecaTipoCor, direitosRoque }
  }

  private calcularPassantPodeSerRealizado(): boolean {
    if (this.passant == null) {
      return false
    }

    const tabuleiroSimulado = new Tabuleiro(this.matrizPecasTipoCor, this.direitosRoque, this.passant)
    const yPeao = this.passant.getY() === 2 ? 3 : 4
    const peaoQueAvancou = this.matrizPecasTipoCor[this.passant.getX()][yPeao]
    if (peaoQueAvancou == null || peaoQueAvancou.tipoPeca !== TipoPeca.PEAO) {
      throw new Error('Passant registrado, mas não confere com a peça movida')
    }

    const corPeaoQueAvancou = peaoQueAvancou.corPeca
    const coordenadas = [
      new Coordenada(this.passant.getX() - 1, yPeao),
      new Coordenada(this.passant.getX() + 1, yPeao)
    ]

    for (const c of coordenadas) {
      if (!Utils.dentroTabuleiro(c)) {
        continue
      }

      const peca = tabuleiroSimulado.getPeca(c)
      if (peca != null && peca.getTipoPeca() === TipoPeca.PEAO && peca.getCor() !== corPeaoQueAvancou) {
        if (peca.lancesValidos().some(coord => Utils.coordenadasIguais(coord, this.passant!))) {
          return true
        }
      }
    }

    return false
  }

  static matrizPecasTipoCorPorFen(fenPecas: string): Array<Array<PecaTipoCor | null>> {
    const matriz = Array.from({ length: 8 }, () => Array<PecaTipoCor | null>(8).fill(null))
    const linhas = fenPecas.split('/')
    let reiBrancoCadastrado = false
    let reiPretoCadastrado = false

    for (let i = 0; i < linhas.length; i++) {
      let contador = 0
      for (const caractere of linhas[i]) {
        if (/\d/.test(caractere)) {
          contador += Number(caractere)
          continue
        }

        const cor = caractere === caractere.toUpperCase() ? CorPeca.BRANCO : CorPeca.PRETO
        const tipoPeca = Utils.tipoPecaParaChar(caractere)
        if (tipoPeca === TipoPeca.REI) {
          if (cor === CorPeca.BRANCO) {
            if (reiBrancoCadastrado) {
              throw new Error('Não é possível cadastrar dois reis de mesma cor')
            }
            reiBrancoCadastrado = true
          } else {
            if (reiPretoCadastrado) {
              throw new Error('Não é possível cadastrar dois reis de mesma cor')
            }
            reiPretoCadastrado = true
          }
        }

        matriz[contador][i] = { tipoPeca, corPeca: cor }
        contador++
      }
    }

    if (!reiBrancoCadastrado || !reiPretoCadastrado) {
      throw new Error('Não é possível gerar um tabuleiro sem Reis')
    }

    return matriz
  }

  private direitosRoqueFen(fenDireitosRoque: string): boolean[][] {
    const direitos = [
      [false, false],
      [false, false]
    ]
    direitos[CorPeca.BRANCO][TipoRoque.MENOR] = fenDireitosRoque.includes('K')
    direitos[CorPeca.BRANCO][TipoRoque.MAIOR] = fenDireitosRoque.includes('Q')
    direitos[CorPeca.PRETO][TipoRoque.MENOR] = fenDireitosRoque.includes('k')
    direitos[CorPeca.PRETO][TipoRoque.MAIOR] = fenDireitosRoque.includes('q')
    return direitos
  }

  private getFenPecas(): string {
    const linhas: string[] = []
    for (let y = 0; y < 8; y++) {
      let linha = ''
      let casasVazias = 0
      for (let x = 0; x < 8; x++) {
        const peca = this.matrizPecasTipoCor[x][y]
        if (peca == null) {
          casasVazias++
          continue
        }

        if (casasVazias > 0) {
          linha += casasVazias
          casasVazias = 0
        }

        let caractere = Utils.charParaTipoPeca(peca.tipoPeca)
        if (peca.corPeca === CorPeca.PRETO) {
          caractere = caractere.toLowerCase()
        }
        linha += caractere
      }

      if (casasVazias > 0) {
        linha += casasVazias
      }
      linhas.push(linha)
    }

    return linhas.join('/')
  }

  private getFenJogadorDaVez(): string {
    return this.jogadorDaVez === CorPeca.BRANCO ? 'w' : 'b'
  }

  private getFenDireitosRoques(): string {
    let fenDireitosRoques = ''
    fenDireitosRoques += this.direitosRoque[CorPeca.BRANCO][TipoRoque.MENOR] ? 'K' : ''
    fenDireitosRoques += this.direitosRoque[CorPeca.BRANCO][TipoRoque.MAIOR] ? 'Q' : ''
    fenDireitosRoques += this.direitosRoque[CorPeca.PRETO][TipoRoque.MENOR] ? 'k' : ''
    fenDireitosRoques += this.direitosRoque[CorPeca.PRETO][TipoRoque.MAIOR] ? 'q' : ''
    return fenDireitosRoques || '-'
  }

  private getFenPassant(): string {
    return this.passant == null ? '-' : this.passant.getNotacao()
  }

  getMatrizPecas(): Array<Array<PecaTipoCor | null>> {
    return this.matrizPecasTipoCor
  }

  getJogadorDaVez(): CorPeca {
    return this.jogadorDaVez
  }

  getDireitosRoque(): boolean[][] {
    return this.direitosRoque
  }

  getPassant(): Coordenada | null {
    return this.passant
  }

  getContadorMeioLances(): number {
    return this.contadorMeioLances
  }

  getContadorLances(): number {
    return this.contadorLances
  }

  getChaveParaRepeticao(): string {
    const partesFen = this.codigoFen.split(' ')
    let chave = `${partesFen[0]} ${partesFen[1]} ${partesFen[2]}`
    if (this.passantPodeSerRealizado) {
      chave += ` ${partesFen[3]}`
    }
    return chave
  }

  getCodigoFen(): string {
    return this.codigoFen
  }
}
