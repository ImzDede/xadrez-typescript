import p5 from 'p5'
import { Jogo } from './engine/Jogo'
import { CorPeca, EstadoPartida, LanceSalvo, TipoPeca } from './engine/types'
import { NomesJogadores, TelaJogo } from './interfaces/TelaJogo'

type ResultadoPartida = {
  titulo: string
  causa: string
}

type ArquivoJogo = {
  jogadores: NomesJogadores
  lances: LanceSalvo[]
}

const sketch = (p: p5) => {
  let jogo: Jogo | null = null
  let telaJogo: TelaJogo | null = null
  let nomesPartida: NomesJogadores | null = null
  let modalAberto: HTMLElement | null = null

  p.setup = () => {
    const tamanho = tamanhoTabuleiro()
    const canvas = p.createCanvas(tamanho, tamanho)
    canvas.parent('container-canvas')
    p.noStroke()
    configurarInterface()
  }

  p.windowResized = () => {
    const tamanho = tamanhoTabuleiro()
    p.resizeCanvas(tamanho, tamanho)
    telaJogo?.redimensionar(p, tamanho)
  }

  p.draw = () => {
    telaJogo?.draw(p)
  }

  p.mouseClicked = evento => {
    const alvo = (evento as { target?: EventTarget | null } | undefined)?.target
    if (modalAberto != null || !(alvo instanceof HTMLCanvasElement)) {
      return
    }

    telaJogo?.mouseClicked(p)
    atualizarMenusAcoes()
    mostrarModalFimSeNecessario()
  }

  function configurarInterface(): void {
    getElemento<HTMLButtonElement>('botao-jogar').addEventListener('click', () => mostrarTela('tela-jogadores'))
    getElemento<HTMLButtonElement>('botao-carregar-jogo').addEventListener('click', () => {
      getElemento<HTMLInputElement>('input-carregar-jogo').click()
    })
    getElemento<HTMLInputElement>('input-carregar-jogo').addEventListener('change', evento => {
      const input = evento.currentTarget as HTMLInputElement
      const arquivo = input.files?.[0]
      if (arquivo != null) {
        void carregarArquivoJogo(arquivo)
      }
    })
    getElemento<HTMLButtonElement>('botao-configuracoes').addEventListener('click', () => abrirModal('janela-config'))
    getElemento<HTMLButtonElement>('botao-iniciar-partida').addEventListener('click', iniciarPartida)
    getElemento<HTMLButtonElement>('config-lateral').addEventListener('click', () => abrirModal('janela-config'))
    getElemento<HTMLButtonElement>('salvar-jogo').addEventListener('click', salvarJogo)
    getElemento<HTMLButtonElement>('reiniciar').addEventListener('click', reiniciarPartida)
    getElemento<HTMLButtonElement>('nova-partida-lateral').addEventListener('click', voltarParaTelaInicial)
    getElemento<HTMLButtonElement>('revanche').addEventListener('click', () => {
      fecharModal()
      reiniciarPartida()
    })
    getElemento<HTMLButtonElement>('nova-partida-modal').addEventListener('click', () => {
      fecharModal()
      voltarParaTelaInicial()
    })
    configurarAcoesJogadores()

    for (const botaoFechar of document.querySelectorAll<HTMLButtonElement>('.fechar')) {
      botaoFechar.addEventListener('click', evento => {
        evento.stopPropagation()
        fecharModal()
      })
    }

    const modalFundo = getElemento('modal-fundo')
    modalFundo.addEventListener('click', evento => {
      evento.stopPropagation()
      if (evento.target === modalFundo) {
        fecharModal()
      }
    })

    const checkDestacar = getElemento<HTMLInputElement>('check-destacar')
    checkDestacar.addEventListener('change', () => {
      telaJogo?.setMostrarUltimoLance(checkDestacar.checked)
    })

    const checkLances = getElemento<HTMLInputElement>('check-lances')
    checkLances.addEventListener('change', () => {
      telaJogo?.setMostrarPossiveisLances(checkLances.checked)
    })

    const selectCor1 = getElemento<HTMLSelectElement>('select-cor1')
    const selectCor2 = getElemento<HTMLSelectElement>('select-cor2')
    selectCor1.addEventListener('change', () => sincronizarCores(selectCor1, selectCor2))
    selectCor2.addEventListener('change', () => sincronizarCores(selectCor2, selectCor1))
  }

  function iniciarPartida(): void {
    nomesPartida = obterNomesPartida()
    criarPartida(new Jogo(), nomesPartida)
    mostrarTela('tela-jogo')
  }

  function criarPartida(jogoDaPartida: Jogo, nomes: NomesJogadores): void {
    fecharMenusAcoes()
    const tamanho = tamanhoTabuleiro()
    jogo = jogoDaPartida
    p.resizeCanvas(tamanho, tamanho)
    telaJogo = new TelaJogo(jogo, tamanho, nomes)
    telaJogo.carregarImagens(p)
    telaJogo.mostrar()

    const checkDestacar = getElemento<HTMLInputElement>('check-destacar')
    const checkLances = getElemento<HTMLInputElement>('check-lances')
    telaJogo.setMostrarUltimoLance(checkDestacar.checked)
    telaJogo.setMostrarPossiveisLances(checkLances.checked)
    atualizarMenusAcoes()
  }

  function reiniciarPartida(): void {
    if (nomesPartida == null) {
      return
    }
    criarPartida(new Jogo(), nomesPartida)
    mostrarTela('tela-jogo')
  }

  function salvarJogo(): void {
    if (jogo == null || nomesPartida == null || jogo.getEstadoPartida() !== EstadoPartida.EM_CURSO) {
      return
    }

    const arquivo: ArquivoJogo = {
      jogadores: nomesPartida,
      lances: jogo.getLancesSalvos()
    }
    const blob = new Blob([JSON.stringify(arquivo, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'xadrez.json'
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  async function carregarArquivoJogo(arquivo: File): Promise<void> {
    try {
      const conteudo = await arquivo.text()
      const dados = validarArquivoJogo(JSON.parse(conteudo))
      const jogoCarregado = new Jogo(dados.lances)

      if (jogoCarregado.getEstadoPartida() !== EstadoPartida.EM_CURSO) {
        throw new Error('O arquivo não contém uma partida em andamento')
      }

      nomesPartida = dados.jogadores
      criarPartida(jogoCarregado, nomesPartida)
      mostrarTela('tela-jogo')
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : 'Arquivo inválido'
      window.alert(`Não foi possível carregar o jogo: ${mensagem}`)
    } finally {
      getElemento<HTMLInputElement>('input-carregar-jogo').value = ''
    }
  }

  function validarArquivoJogo(valor: unknown): ArquivoJogo {
    if (typeof valor !== 'object' || valor == null) {
      throw new Error('Estrutura JSON inválida')
    }

    const objeto = valor as { jogadores?: unknown; lances?: unknown }
    if (typeof objeto.jogadores !== 'object' || objeto.jogadores == null || !Array.isArray(objeto.lances)) {
      throw new Error('O arquivo precisa conter jogadores e lances')
    }

    const jogadores = objeto.jogadores as { branco?: unknown; preto?: unknown }
    if (typeof jogadores.branco !== 'string' || typeof jogadores.preto !== 'string'
      || jogadores.branco.trim() === '' || jogadores.preto.trim() === '') {
      throw new Error('Nomes de jogadores inválidos')
    }

    const lances: LanceSalvo[] = objeto.lances.map((valorLance: unknown) => {
      if (typeof valorLance !== 'object' || valorLance == null) {
        throw new Error('Lance inválido')
      }

      const lance = valorLance as { origem?: unknown; destino?: unknown; promocao?: unknown }
      if (typeof lance.origem !== 'string' || !/^[a-h][1-8]$/.test(lance.origem)
        || typeof lance.destino !== 'string' || !/^[a-h][1-8]$/.test(lance.destino)) {
        throw new Error('Coordenada de lance inválida')
      }

      const tiposPromocao = [TipoPeca.CAVALO, TipoPeca.BISPO, TipoPeca.TORRE, TipoPeca.DAMA]
      if (lance.promocao !== null
        && (typeof lance.promocao !== 'number' || !tiposPromocao.includes(lance.promocao))) {
        throw new Error('Promoção inválida')
      }

      return {
        origem: lance.origem,
        destino: lance.destino,
        promocao: lance.promocao as TipoPeca | null
      }
    })

    return {
      jogadores: {
        branco: jogadores.branco.trim(),
        preto: jogadores.preto.trim()
      },
      lances
    }
  }

  function voltarParaTelaInicial(): void {
    fecharModal()
    fecharMenusAcoes()
    telaJogo = null
    jogo = null
    mostrarTela('tela-inicial')
  }

  function obterNomesPartida(): NomesJogadores {
    const nome1 = getElemento<HTMLInputElement>('input-nome1').value.trim() || 'Jogador 1'
    const nome2 = getElemento<HTMLInputElement>('input-nome2').value.trim() || 'Jogador 2'
    let corNome1 = getElemento<HTMLSelectElement>('select-cor1').value

    if (corNome1 === 'aleatorio') {
      corNome1 = Math.random() < 0.5 ? 'branco' : 'preto'
    }

    return corNome1 === 'branco'
      ? { branco: nome1, preto: nome2 }
      : { branco: nome2, preto: nome1 }
  }

  function sincronizarCores(seletorAlterado: HTMLSelectElement, outroSeletor: HTMLSelectElement): void {
    if (seletorAlterado.value === 'branco') {
      outroSeletor.value = 'preto'
    } else if (seletorAlterado.value === 'preto') {
      outroSeletor.value = 'branco'
    } else {
      outroSeletor.value = 'aleatorio'
    }
  }

  function configurarAcoesJogadores(): void {
    for (const cor of [CorPeca.BRANCO, CorPeca.PRETO]) {
      const sufixo = sufixoCor(cor)
      const botaoMenu = getElemento<HTMLButtonElement>(`menu-jogador-${sufixo}`)
      const menu = getElemento(`menu-acoes-${sufixo}`)

      botaoMenu.addEventListener('click', evento => {
        evento.stopPropagation()
        if (!podeAgir(cor)) {
          return
        }
        fecharMenusAcoes(menu)
        menu.classList.toggle('aberto')
      })

      getElemento<HTMLButtonElement>(`desistir-${sufixo}`).addEventListener('click', () => desistirJogador(cor))
    }

    document.addEventListener('click', () => fecharMenusAcoes())
  }

  function desistirJogador(corJogador: CorPeca): void {
    if (!podeAgir(corJogador)) {
      return
    }

    telaJogo!.desistir(corJogador)
    fecharMenusAcoes()
    mostrarModalFimSeNecessario()
  }

  function atualizarMenusAcoes(): void {
    for (const cor of [CorPeca.BRANCO, CorPeca.PRETO]) {
      const sufixo = sufixoCor(cor)
      const botaoMenu = getElemento<HTMLButtonElement>(`menu-jogador-${sufixo}`)
      const desistencia = getElemento<HTMLButtonElement>(`desistir-${sufixo}`)
      botaoMenu.disabled = !podeAgir(cor)
      desistencia.disabled = !podeAgir(cor)
    }
  }

  function podeAgir(corJogador: CorPeca): boolean {
    return jogo != null
      && jogo.getEstadoPartida() === EstadoPartida.EM_CURSO
      && jogo.getJogadorDaVez() === corJogador
  }

  function sufixoCor(corJogador: CorPeca): string {
    return corJogador === CorPeca.BRANCO ? 'brancas' : 'pretas'
  }

  function fecharMenusAcoes(menuAberto?: HTMLElement): void {
    for (const menu of document.querySelectorAll<HTMLElement>('.menu-acoes-jogador')) {
      if (menu !== menuAberto) {
        menu.classList.remove('aberto')
      }
    }
  }

  function tamanhoTabuleiro(): number {
    if (p.windowWidth <= 767) {
      return Math.floor(Math.min(p.windowWidth * 0.66, p.windowHeight * 0.72))
    }
    return Math.floor(Math.min(p.windowWidth, p.windowHeight) * 0.7)
  }

  function mostrarTela(id: string): void {
    for (const tela of document.querySelectorAll<HTMLElement>('.tela')) {
      tela.style.display = tela.id === id ? 'flex' : 'none'
    }
  }

  function abrirModal(id: string): void {
    const fundo = getElemento('modal-fundo')
    const janela = getElemento(id)

    if (modalAberto != null) {
      modalAberto.style.display = 'none'
    }

    fundo.style.display = 'flex'
    janela.style.display = 'flex'
    modalAberto = janela
  }

  function fecharModal(): void {
    if (modalAberto != null) {
      modalAberto.style.display = 'none'
      modalAberto = null
    }
    getElemento('modal-fundo').style.display = 'none'
  }

  function mostrarModalFimSeNecessario(): void {
    if (jogo == null || nomesPartida == null) {
      return
    }

    const resultado = resultadoDaPartida(jogo.getEstadoPartida())
    if (resultado == null) {
      return
    }

    getElemento('estado').textContent = resultado.titulo
    getElemento('causa').textContent = resultado.causa
    abrirModal('janela-fim')
  }

  function resultadoDaPartida(estado: EstadoPartida): ResultadoPartida | null {
    if (nomesPartida == null) {
      return null
    }

    switch (estado) {
      case EstadoPartida.VITORIA_BRANCO:
        return { titulo: 'Vitória', causa: `${nomesPartida.branco} por xeque-mate` }
      case EstadoPartida.VITORIA_PRETO:
        return { titulo: 'Vitória', causa: `${nomesPartida.preto} por xeque-mate` }
      case EstadoPartida.DESISTENCIA_BRANCO:
        return { titulo: 'Vitória', causa: `${nomesPartida.preto} por desistência de ${nomesPartida.branco}` }
      case EstadoPartida.DESISTENCIA_PRETO:
        return { titulo: 'Vitória', causa: `${nomesPartida.branco} por desistência de ${nomesPartida.preto}` }
      case EstadoPartida.EMPATE_AFOGAMENTO:
        return { titulo: 'Empate', causa: 'por afogamento' }
      case EstadoPartida.EMPATE_MATERIAL:
        return { titulo: 'Empate', causa: 'por falta de material' }
      case EstadoPartida.EMPATE_TRIPLA_REPETICAO:
        return { titulo: 'Empate', causa: 'por tripla repetição' }
      case EstadoPartida.EMPATE_50_LANCES:
        return { titulo: 'Empate', causa: 'pela regra dos 50 lances' }
      default:
        return null
    }
  }

  function getElemento<T extends HTMLElement>(id: string): T {
    const elemento = document.getElementById(id)
    if (elemento == null) {
      throw new Error(`Elemento de interface não encontrado: #${id}`)
    }
    return elemento as T
  }
}

new p5(sketch)
