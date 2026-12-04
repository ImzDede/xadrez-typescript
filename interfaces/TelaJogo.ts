import p5 from 'p5'
import { Jogo } from '../engine/Jogo'
import { CorPeca } from '../engine/types'
import { PainelJogadores } from './PainelJogadores'
import { PainelJogadas } from './PainelJogadas'
import { TabuleiroInterface } from './TabuleiroInterface'

export type NomesJogadores = {
  branco: string
  preto: string
}

export class TelaJogo {
  private readonly jogo: Jogo
  private tabuleiroInterface: TabuleiroInterface
  private readonly painelJogadores: PainelJogadores
  private readonly painelJogadas: PainelJogadas

  constructor(jogo: Jogo, tamanhoTabuleiro: number, nomes: NomesJogadores) {
    this.jogo = jogo
    this.tabuleiroInterface = new TabuleiroInterface(0, 0, tamanhoTabuleiro, jogo)
    this.painelJogadores = new PainelJogadores()
    this.painelJogadas = new PainelJogadas(index => this.irParaMeioLance(index))
    this.painelJogadores.definirNome(CorPeca.BRANCO, nomes.branco)
    this.painelJogadores.definirNome(CorPeca.PRETO, nomes.preto)
  }

  mostrar(): void {
    this.getElemento('tela-inicial').style.display = 'none'
    this.getElemento('tela-jogadores').style.display = 'none'
    this.getElemento('tela-jogo').style.display = 'flex'

    this.painelJogadores.atualizar(this.jogo)
    this.atualizarPainelJogadas()
  }

  carregarImagens(p: p5): void {
    this.tabuleiroInterface.carregarImagens(p)
  }

  redimensionar(p: p5, tamanhoTabuleiro: number): void {
    const mostrarUltimoLance = this.getMostrarUltimoLance()
    const mostrarPossiveisLances = this.getMostrarPossiveisLances()

    this.tabuleiroInterface = new TabuleiroInterface(0, 0, tamanhoTabuleiro, this.jogo)
    this.tabuleiroInterface.carregarImagens(p)
    this.setMostrarUltimoLance(mostrarUltimoLance)
    this.setMostrarPossiveisLances(mostrarPossiveisLances)
    this.atualizarPainelJogadas()
  }

  draw(p: p5): void {
    this.tabuleiroInterface.draw(p)
  }

  mouseClicked(p: p5): void {
    this.tabuleiroInterface.mouseClicked(p)
    this.painelJogadores.atualizar(this.jogo)
    this.atualizarPainelJogadas()
  }

  voltarLance(): void {
    this.tabuleiroInterface.voltarLance()
    this.atualizarPainelJogadas()
  }

  passarLance(): void {
    this.tabuleiroInterface.passarLance()
    this.atualizarPainelJogadas()
  }

  irParaMeioLance(index: number): void {
    const indexUltimoMeioLance = this.jogo.getIndexUltimoMeioLance()
    if (index === indexUltimoMeioLance) {
      this.tabuleiroInterface.irParaMeioLance(null)
    } else {
      this.tabuleiroInterface.irParaMeioLance(index)
    }
    this.atualizarPainelJogadas()
  }

  getMostrarPossiveisLances(): boolean {
    return this.tabuleiroInterface.getMostrarPossiveisLances()
  }

  setMostrarPossiveisLances(mostrar: boolean): void {
    this.tabuleiroInterface.setMostrarPossiveisLances(mostrar)
  }

  getMostrarUltimoLance(): boolean {
    return this.tabuleiroInterface.getMostrarUltimoLance()
  }

  setMostrarUltimoLance(mostrar: boolean): void {
    this.tabuleiroInterface.setMostrarUltimoLance(mostrar)
  }

  desistir(corJogador: CorPeca): void {
    this.jogo.desistir(corJogador)
  }

  private atualizarPainelJogadas(): void {
    this.painelJogadas.atualizar(
      this.jogo,
      this.tabuleiroInterface.getIndiceMeioLanceVisualizado()
    )
  }

  private getElemento(id: string): HTMLElement {
    const elemento = document.getElementById(id)
    if (elemento == null) {
      throw new Error(`Elemento de interface não encontrado: #${id}`)
    }
    return elemento
  }
}
