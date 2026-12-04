import { Jogo } from '../engine/Jogo'

type SelecionarMeioLance = (index: number) => void

export class PainelJogadas {
  private readonly lista: HTMLElement
  private readonly selecionarMeioLance: SelecionarMeioLance

  constructor(selecionarMeioLance: SelecionarMeioLance) {
    this.lista = this.getElemento('lista-jogadas')
    this.selecionarMeioLance = selecionarMeioLance
  }

  atualizar(jogo: Jogo, indexSelecionado: number | null): void {
    this.lista.replaceChildren()

    for (let indexBranco = 0; ; indexBranco += 2) {
      const meioLanceBranco = jogo.getMeioLance(indexBranco)
      if (meioLanceBranco == null) {
        break
      }

      const meioLancePreto = jogo.getMeioLance(indexBranco + 1)
      const card = document.createElement('div')
      card.className = 'jogada'

      const numero = document.createElement('span')
      numero.className = 'numero'
      numero.textContent = `${indexBranco / 2 + 1}.`

      card.appendChild(numero)
      card.appendChild(this.criarBotaoMeioLance(
        meioLanceBranco.getLanceRealizado().getNotacao(),
        indexBranco,
        indexSelecionado === indexBranco
      ))

      if (meioLancePreto == null) {
        const vazio = document.createElement('span')
        vazio.className = 'meio-lance vazio'
        card.appendChild(vazio)
      } else {
        card.appendChild(this.criarBotaoMeioLance(
          meioLancePreto.getLanceRealizado().getNotacao(),
          indexBranco + 1,
          indexSelecionado === indexBranco + 1
        ))
      }

      this.lista.appendChild(card)
    }
  }

  private criarBotaoMeioLance(notacao: string, index: number, selecionado: boolean): HTMLButtonElement {
    const botao = document.createElement('button')
    botao.className = selecionado ? 'meio-lance selecionado' : 'meio-lance'
    botao.type = 'button'
    botao.textContent = notacao
    botao.addEventListener('click', () => this.selecionarMeioLance(index))
    return botao
  }

  private getElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id)
    if (elemento == null) {
      throw new Error(`Elemento de interface não encontrado: #${id}`)
    }
    return elemento as T
  }
}
