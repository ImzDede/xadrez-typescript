import { Jogo } from '../engine/Jogo'
import { CorPeca, TipoPeca } from '../engine/types'

const nomesArquivosPecas: Record<TipoPeca, string> = {
  [TipoPeca.PEAO]: 'Peao',
  [TipoPeca.CAVALO]: 'Cavalo',
  [TipoPeca.BISPO]: 'Bispo',
  [TipoPeca.TORRE]: 'Torre',
  [TipoPeca.DAMA]: 'Dama',
  [TipoPeca.REI]: 'Rei'
}

const ordemCapturadas: Record<TipoPeca, number> = {
  [TipoPeca.DAMA]: 0,
  [TipoPeca.TORRE]: 1,
  [TipoPeca.BISPO]: 2,
  [TipoPeca.CAVALO]: 3,
  [TipoPeca.PEAO]: 4,
  [TipoPeca.REI]: 5
}

export class PainelJogadores {
  private readonly nomes: Record<CorPeca, HTMLElement>
  private readonly capturadas: Record<CorPeca, HTMLElement>
  private readonly pontuacoes: Record<CorPeca, HTMLElement>

  constructor() {
    this.nomes = {
      [CorPeca.BRANCO]: this.getElemento('jogador-brancas'),
      [CorPeca.PRETO]: this.getElemento('jogador-pretas')
    }
    this.capturadas = {
      [CorPeca.BRANCO]: this.getElemento('capturadas-brancas'),
      [CorPeca.PRETO]: this.getElemento('capturadas-pretas')
    }
    this.pontuacoes = {
      [CorPeca.BRANCO]: this.getElemento('pontuacao-brancas'),
      [CorPeca.PRETO]: this.getElemento('pontuacao-pretas')
    }
  }

  definirNome(corJogador: CorPeca, nome: string): void {
    this.nomes[corJogador].textContent = nome
  }

  atualizar(jogo: Jogo): void {
    const pontuacoes = {
      [CorPeca.BRANCO]: jogo.getPontuacao(CorPeca.BRANCO),
      [CorPeca.PRETO]: jogo.getPontuacao(CorPeca.PRETO)
    }

    for (const corJogador of [CorPeca.BRANCO, CorPeca.PRETO]) {
      const corOponente = corJogador === CorPeca.BRANCO ? CorPeca.PRETO : CorPeca.BRANCO
      const vantagem = pontuacoes[corJogador] - pontuacoes[corOponente]
      this.pontuacoes[corJogador].textContent = vantagem > 0 ? `+${vantagem}` : ''
      this.atualizarCapturadas(corJogador, jogo.getCapturadas(corJogador))
    }
  }

  private atualizarCapturadas(corJogador: CorPeca, tipos: TipoPeca[]): void {
    const destino = this.capturadas[corJogador]
    destino.replaceChildren()

    const prefixoCorPeca = corJogador === CorPeca.BRANCO ? 'p' : 'b'
    const tiposOrdenados = [...tipos].sort((a, b) => ordemCapturadas[a] - ordemCapturadas[b])
    for (const tipo of tiposOrdenados) {
      const imagem = document.createElement('img')
      imagem.src = `./assets/${prefixoCorPeca}${nomesArquivosPecas[tipo]}.png`
      imagem.alt = nomesArquivosPecas[tipo]
      destino.appendChild(imagem)
    }
  }

  private getElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id)
    if (elemento == null) {
      throw new Error(`Elemento de interface não encontrado: #${id}`)
    }
    return elemento as T
  }
}
