import p5 from 'p5'
import { Coordenada } from '../engine/Coordenada'
import { Jogo } from '../engine/Jogo'
import { CorPeca, EstadoPartida, PecaTipoCor } from '../engine/types'
import { Peca } from '../engine/pecas/Peca'
import { Utils } from '../engine/utilitarios/Utils'
import { Cores } from './Cores'
import { ElementoDeInterface } from './ElementoDeInterface'
import { PromocaoInterface } from './PromocaoInterface'

type DimensoesQuadrado = {
  x: number
  y: number
  t: number
}

export class TabuleiroInterface extends ElementoDeInterface {
  private readonly jogo: Jogo
  private imagensPecas!: p5.Image[][]
  private pecaSelecionada: Peca | null = null
  private coordenadasLancesValidosSelecionados: Coordenada[] | null = null
  private promocaoInterface: PromocaoInterface | null = null
  private mostrarUltimoLance = true
  private mostrarPossiveisLances = true
  private indexMeioLanceVisualizado = -1
  private meioLanceVisualizado: ReturnType<Jogo['getMeioLance']> = null

  constructor(x: number, y: number, tamanho: number, jogo: Jogo) {
    super(x, y, tamanho)
    this.jogo = jogo
  }

  carregarImagens(p: p5): void {
    this.imagensPecas = [
      [
        p.loadImage('./assets/bPeao.png'),
        p.loadImage('./assets/bCavalo.png'),
        p.loadImage('./assets/bBispo.png'),
        p.loadImage('./assets/bTorre.png'),
        p.loadImage('./assets/bDama.png'),
        p.loadImage('./assets/bRei.png')
      ],
      [
        p.loadImage('./assets/pPeao.png'),
        p.loadImage('./assets/pCavalo.png'),
        p.loadImage('./assets/pBispo.png'),
        p.loadImage('./assets/pTorre.png'),
        p.loadImage('./assets/pDama.png'),
        p.loadImage('./assets/pRei.png')
      ]
    ]
  }

  voltarLance(): void {
    if (this.jogo.getUltimoMeioLance() == null) {
      return
    }

    if (this.indexMeioLanceVisualizado === -1) {
      const index = this.jogo.getIndexUltimoMeioLance() - 1
      if (index >= 0) {
        this.irParaMeioLance(index)
      }
    } else if (this.indexMeioLanceVisualizado > 0) {
      this.irParaMeioLance(this.indexMeioLanceVisualizado - 1)
    }
  }

  passarLance(): void {
    if (this.indexMeioLanceVisualizado === -1) {
      return
    }

    const indexUltimoMeioLance = this.jogo.getIndexUltimoMeioLance()
    const proximoIndex = this.indexMeioLanceVisualizado + 1
    if (proximoIndex === indexUltimoMeioLance) {
      this.irParaMeioLance(null)
    } else {
      this.irParaMeioLance(proximoIndex)
    }
  }

  irParaMeioLance(index: number | null): void {
    if (index == null) {
      this.indexMeioLanceVisualizado = -1
      this.meioLanceVisualizado = null
    } else {
      const meioLance = this.jogo.getMeioLance(index)
      if (meioLance == null) {
        return
      }
      this.indexMeioLanceVisualizado = index
      this.meioLanceVisualizado = meioLance
    }

    this.pecaSelecionada = null
    this.coordenadasLancesValidosSelecionados = null
  }

  getIndiceMeioLanceVisualizado(): number | null {
    return this.indexMeioLanceVisualizado === -1 ? null : this.indexMeioLanceVisualizado
  }

  getMostrarUltimoLance(): boolean {
    return this.mostrarUltimoLance
  }

  setMostrarUltimoLance(mostrarUltimoLance: boolean): void {
    this.mostrarUltimoLance = mostrarUltimoLance
  }

  getMostrarPossiveisLances(): boolean {
    return this.mostrarPossiveisLances
  }

  setMostrarPossiveisLances(mostrarPossiveisLances: boolean): void {
    this.mostrarPossiveisLances = mostrarPossiveisLances
  }

  private desenharLetrasNumeros(p: p5): void {
    const abc = 'abcdefgh'
    p.textSize(this.w / 40)
    const tamanhoQuadrado = this.w / 8
    for (let i = 0; i < 8; i++) {
      const corLetras = i % 2 === 0 ? Cores.PRINCIPAL_CLARO : Cores.PRINCIPAL_ESCURO
      const corNumeros = i % 2 === 0 ? Cores.PRINCIPAL_ESCURO : Cores.PRINCIPAL_CLARO

      p.textAlign(p.RIGHT, p.BOTTOM)
      p.fill(corLetras)
      p.text(abc.charAt(i), tamanhoQuadrado + tamanhoQuadrado * i - 2 + this.x, this.w - 2 + this.y)

      p.textAlign(p.LEFT, p.TOP)
      p.fill(corNumeros)
      p.text(8 - i, this.x + 2, tamanhoQuadrado * i + 2 + this.y)
    }
  }

  private coordenadaHover(p: p5): Coordenada {
    const tamanhoQuadrado = this.w / 8
    return new Coordenada(
      Math.floor((p.mouseX - this.x) / tamanhoQuadrado),
      Math.floor((p.mouseY - this.y) / tamanhoQuadrado)
    )
  }

  private getDimensoesQuadrado(x: number, y: number): DimensoesQuadrado
  private getDimensoesQuadrado(c: Coordenada): DimensoesQuadrado
  private getDimensoesQuadrado(xOuCoordenada: number | Coordenada, y?: number): DimensoesQuadrado {
    const x = xOuCoordenada instanceof Coordenada ? xOuCoordenada.getX() : xOuCoordenada
    const coordenadaY = xOuCoordenada instanceof Coordenada ? xOuCoordenada.getY() : y!
    const tamanhoQuadrado = this.w / 8
    return {
      x: this.x + tamanhoQuadrado * x,
      y: this.y + tamanhoQuadrado * coordenadaY,
      t: tamanhoQuadrado
    }
  }

  private desenharQuadrados(p: p5): void {
    for (let i = 0; i < 8; i++) {
      for (let j = 0; j < 8; j++) {
        p.fill((i + j) % 2 === 0 ? Cores.PRINCIPAL_CLARO : Cores.PRINCIPAL_ESCURO)
        const q = this.getDimensoesQuadrado(i, j)
        p.rect(q.x, q.y, q.t, q.t)
      }
    }
  }

  private desenharQuadradosHover(p: p5): void {
    const c = this.coordenadaHover(p)
    p.fill(Cores.HOVER)
    const q = this.getDimensoesQuadrado(c)
    p.rect(q.x, q.y, q.t, q.t)
  }

  private desenharPecas(p: p5): void {
    if (this.meioLanceVisualizado == null) {
      for (const coluna of this.jogo.getTabuleiro().getMatriz()) {
        for (const peca of coluna) {
          if (peca != null) {
            const q = this.getDimensoesQuadrado(peca.getCoordenada())
            p.image(this.imagensPecas[peca.getCor()][peca.getTipoPeca()], q.x + 0.1 * q.t, q.y + 0.1 * q.t, q.t * 0.8, q.t * 0.8)
          }
        }
      }
      return
    }

    const matriz = this.meioLanceVisualizado.getInstanteDoJogo().getMatrizPecas()
    for (let x = 0; x < 8; x++) {
      for (let y = 0; y < 8; y++) {
        const peca = matriz[x][y]
        if (peca != null) {
          const q = this.getDimensoesQuadrado(x, y)
          p.image(this.imagensPecas[peca.corPeca][peca.tipoPeca], q.x + 0.1 * q.t, q.y + 0.1 * q.t, q.t * 0.8, q.t * 0.8)
        }
      }
    }
  }

  private selecionarDesselecionarPeca(p: p5): void {
    const c = this.coordenadaHover(p)
    if (!Utils.dentroTabuleiro(c)) {
      return
    }

    const peca = this.jogo.getTabuleiro().getPeca(c)
    if (peca == null || peca === this.pecaSelecionada || peca.getCor() !== this.jogo.getJogadorDaVez()) {
      this.pecaSelecionada = null
      this.coordenadasLancesValidosSelecionados = null
    } else {
      this.pecaSelecionada = peca
      this.coordenadasLancesValidosSelecionados = peca.lancesValidos()
    }
  }

  private desenharLancesValidos(p: p5): void {
    if (this.pecaSelecionada == null) {
      return
    }

    for (const coordenada of this.coordenadasLancesValidosSelecionados!) {
      const q = this.getDimensoesQuadrado(coordenada)
      p.fill(Cores.POSSIVEL_LANCE_FUNDO)
      p.rect(q.x, q.y, q.t, q.t)
      p.fill(Cores.POSSIVEL_LANCE_DETALHE)
      if (this.jogo.getTabuleiro().getPeca(coordenada) == null) {
        p.circle(q.x + q.t / 2, q.y + q.t / 2, q.t / 3)
      } else {
        p.stroke(Cores.POSSIVEL_LANCE_DETALHE)
        p.strokeWeight(q.t / 12)
        p.noFill()
        p.circle(q.x + q.t / 2, q.y + q.t / 2, q.t * 0.8)
        p.noStroke()
      }
    }
  }

  private desenharMarcacaoSelecionado(p: p5): void {
    if (this.pecaSelecionada == null) {
      return
    }
    const q = this.getDimensoesQuadrado(this.pecaSelecionada.getCoordenada())
    p.fill(Cores.MARCADO)
    p.rect(q.x, q.y, q.t, q.t)
  }

  private desenharUltimoMeioLance(p: p5): void {
    const meioLance = this.meioLanceVisualizado ?? this.jogo.getUltimoMeioLance()
    if (meioLance == null) {
      return
    }

    const lance = meioLance.getLanceRealizado()
    const q1 = this.getDimensoesQuadrado(lance.getCoordOrigem())
    const q2 = this.getDimensoesQuadrado(lance.getCoordDestino())
    p.fill(Cores.MARCADO)
    p.rect(q1.x, q1.y, q1.t, q1.t)
    p.rect(q2.x, q2.y, q2.t, q2.t)
  }

  private moverPeca(p: p5): void {
    const peca = this.pecaSelecionada
    if (peca == null) {
      return
    }

    const coordHover = this.coordenadaHover(p)
    if (!Utils.dentroTabuleiro(coordHover)) {
      return
    }

    const lanceValido = this.coordenadasLancesValidosSelecionados!.some(c => Utils.coordenadasIguais(c, coordHover))
    if (!lanceValido) {
      return
    }

    this.jogo.realizarJogada(peca, coordHover)
    if (this.jogo.getEstadoPartida() === EstadoPartida.AGUARDANDO_PROMOCAO) {
      this.criarPromocaoInterface(this.jogo.getCoordenadaPromocao(), this.jogo.getCorPromocao())
    }
    this.pecaSelecionada = null
    this.coordenadasLancesValidosSelecionados = null
  }

  private criarPromocaoInterface(c: Coordenada, cor: CorPeca): void {
    const q = this.getDimensoesQuadrado(c)
    this.promocaoInterface = new PromocaoInterface(q.x, q.y, q.t, cor, this.jogo, this.imagensPecas, this)
  }

  removerPromocaoInterface(): void {
    this.promocaoInterface = null
  }

  draw(p: p5): void {
    this.desenharQuadrados(p)
    this.desenharLetrasNumeros(p)
    if (this.jogo.getEstadoPartida() === EstadoPartida.EM_CURSO && this.meioLanceVisualizado == null) {
      this.desenharQuadradosHover(p)
    }
    if (this.mostrarUltimoLance) {
      this.desenharUltimoMeioLance(p)
    }
    this.desenharMarcacaoSelecionado(p)
    this.desenharPecas(p)
    if (this.mostrarPossiveisLances) {
      this.desenharLancesValidos(p)
    }
    if (this.promocaoInterface != null) {
      this.promocaoInterface.draw(p)
    }
  }

  mouseClicked(p: p5): void {
    if (this.jogo.getEstadoPartida() === EstadoPartida.AGUARDANDO_PROMOCAO && this.promocaoInterface != null && this.meioLanceVisualizado == null) {
      this.promocaoInterface.mouseClicked(p)
    }

    if (this.jogo.getEstadoPartida() === EstadoPartida.EM_CURSO && this.meioLanceVisualizado == null) {
      this.moverPeca(p)
      this.selecionarDesselecionarPeca(p)
    }
  }
}
