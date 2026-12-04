import { Coordenada } from '../Coordenada'
import { Tabuleiro } from '../Tabuleiro'
import { CorPeca, TipoPeca } from '../types'
import { Bispo } from '../pecas/Bispo'
import { Cavalo } from '../pecas/Cavalo'
import { Dama } from '../pecas/Dama'
import { Peao } from '../pecas/Peao'
import { Peca } from '../pecas/Peca'
import { Rei } from '../pecas/Rei'
import { Torre } from '../pecas/Torre'

export class Utils {
  static dentroTabuleiro(x: number, y: number): boolean
  static dentroTabuleiro(c: Coordenada): boolean
  static dentroTabuleiro(xOuCoordenada: number | Coordenada, y?: number): boolean {
    if (xOuCoordenada instanceof Coordenada) {
      return Utils.dentroTabuleiro(xOuCoordenada.getX(), xOuCoordenada.getY())
    }

    return xOuCoordenada >= 0 && y !== undefined && y >= 0 && xOuCoordenada <= 7 && y <= 7
  }

  static corInversa(cor: CorPeca): CorPeca {
    return cor === CorPeca.BRANCO ? CorPeca.PRETO : CorPeca.BRANCO
  }

  static coordenadasIguais(c1: Coordenada, c2: Coordenada): boolean {
    return c1.getX() === c2.getX() && c1.getY() === c2.getY()
  }

  static fenValido(fen: string | null | undefined): boolean {
    if (fen == null || fen.trim().length === 0) {
      return false
    }

    const partes = fen.trim().split(/\s+/)
    return partes.length === 6
      && Utils.posicaoPecasFenValida(partes[0])
      && Utils.corJogadorFenValida(partes[1])
      && Utils.direitosRoqueFenValidos(partes[2])
      && Utils.passantFenValido(partes[3])
      && /^\d+$/.test(partes[4])
      && /^[1-9]\d*$/.test(partes[5])
  }

  static posicaoPecasFenValida(posicao: string | undefined): boolean {
    if (posicao == null) {
      return false
    }

    const linhas = posicao.split('/')
    if (linhas.length !== 8) {
      return false
    }

    for (const linha of linhas) {
      let casas = 0
      for (const caractere of linha) {
        if (caractere >= '1' && caractere <= '8') {
          casas += Number(caractere)
        } else if ('rnbqkpRNBQKP'.includes(caractere)) {
          casas++
        } else {
          return false
        }
      }

      if (casas !== 8) {
        return false
      }
    }

    return true
  }

  private static corJogadorFenValida(cor: string): boolean {
    return cor === 'w' || cor === 'b'
  }

  static direitosRoqueFenValidos(direitosRoque: string | undefined): boolean {
    if (direitosRoque == null) {
      return false
    }

    return direitosRoque === '-' || (direitosRoque.length > 0 && /^K?Q?k?q?$/.test(direitosRoque))
  }

  static passantFenValido(passant: string | undefined): boolean {
    if (passant == null) {
      return false
    }

    return passant === '-' || /^[a-h][36]$/.test(passant)
  }

  static charParaTipoPeca(tipoPeca: TipoPeca): string {
    switch (tipoPeca) {
      case TipoPeca.PEAO: return 'P'
      case TipoPeca.CAVALO: return 'N'
      case TipoPeca.BISPO: return 'B'
      case TipoPeca.TORRE: return 'R'
      case TipoPeca.DAMA: return 'Q'
      case TipoPeca.REI: return 'K'
    }
  }

  static tipoPecaParaChar(caractere: string): TipoPeca {
    switch (caractere.toLowerCase()) {
      case 'p': return TipoPeca.PEAO
      case 'n': return TipoPeca.CAVALO
      case 'b': return TipoPeca.BISPO
      case 'r': return TipoPeca.TORRE
      case 'q': return TipoPeca.DAMA
      case 'k': return TipoPeca.REI
      default: throw new Error('Char de peça inválido')
    }
  }

  static criarPeca(tipo: TipoPeca, cor: CorPeca, c: Coordenada, tabuleiro: Tabuleiro): Peca {
    switch (tipo) {
      case TipoPeca.PEAO: return new Peao(cor, c, tabuleiro)
      case TipoPeca.CAVALO: return new Cavalo(cor, c, tabuleiro)
      case TipoPeca.BISPO: return new Bispo(cor, c, tabuleiro)
      case TipoPeca.TORRE: return new Torre(cor, c, tabuleiro)
      case TipoPeca.DAMA: return new Dama(cor, c, tabuleiro)
      case TipoPeca.REI: return new Rei(cor, c, tabuleiro)
    }
  }

}
