import { Coordenada } from './Coordenada'
import { InstanteDoJogo } from './lances/InstanteDoJogo'
import { LanceCompletoHistorico } from './lances/LanceCompletoHistorico'
import { LanceRealizado } from './lances/LanceRealizado'
import { MeioLanceHistorico } from './lances/MeioLanceHistorico'
import { CorPeca, EstadoPartida, LanceSalvo, TipoPeca, TipoXeque } from './types'
import { Utils } from './utilitarios/Utils'
import { Peao } from './pecas/Peao'
import { Peca } from './pecas/Peca'
import { Tabuleiro } from './Tabuleiro'

export class Jogo {
  private tabuleiro!: Tabuleiro
  private jogadorDaVez!: CorPeca
  private estadoPartida: EstadoPartida
  private coordenadaPromocao: Coordenada | null = null
  private corPromocao: CorPeca | null = null
  private promocaoPendente: ((tipoPeca: TipoPeca | null) => void) | null = null
  private contadorMeioLances!: number
  private contadorLances!: number
  private historico: LanceCompletoHistorico[]
  private static readonly chaveRepeticaoInicial = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq'

  constructor()
  constructor(lancesSalvos: LanceSalvo[])
  constructor(lancesSalvos?: LanceSalvo[]) {
    this.carregarInstanteDoJogo(new InstanteDoJogo('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'))
    this.historico = []
    this.estadoPartida = EstadoPartida.EM_CURSO

    if (lancesSalvos !== undefined) {
      this.reproduzirLances(lancesSalvos)
    }
  }

  private carregarInstanteDoJogo(instanteDoJogo: InstanteDoJogo): void {
    this.tabuleiro = new Tabuleiro(
      instanteDoJogo.getMatrizPecas(),
      instanteDoJogo.getDireitosRoque(),
      instanteDoJogo.getPassant()
    )
    this.jogadorDaVez = instanteDoJogo.getJogadorDaVez()
    this.contadorMeioLances = instanteDoJogo.getContadorMeioLances()
    this.contadorLances = instanteDoJogo.getContadorLances()
  }

  getUltimoMeioLance(): MeioLanceHistorico | null {
    if (this.historico.length === 0) {
      return null
    }
    const ultimo = this.historico[this.historico.length - 1]
    return ultimo.getMeioLancePreto() ?? ultimo.getMeioLanceBranco()
  }

  getMeioLance(index: number): MeioLanceHistorico | null {
    if (this.historico.length === 0) {
      return null
    }

    const indiceLanceCompleto = Math.trunc(index / 2)
    if (indiceLanceCompleto >= this.historico.length) {
      return null
    }

    const lanceCompleto = this.historico[indiceLanceCompleto]
    return index % 2 === 0
      ? lanceCompleto.getMeioLanceBranco()
      : lanceCompleto.getMeioLancePreto()
  }

  getIndexUltimoMeioLance(): number {
    const ultimoLanceCompleto = this.historico[this.historico.length - 1]
    const index = (this.historico.length - 1) * 2
    return ultimoLanceCompleto.getMeioLancePreto() != null ? index + 1 : index
  }

  getLancesSalvos(): LanceSalvo[] {
    const lances: LanceSalvo[] = []

    for (let index = 0; ; index++) {
      const meioLance = this.getMeioLance(index)
      if (meioLance == null) {
        break
      }

      const lance = meioLance.getLanceRealizado()
      lances.push({
        origem: lance.getCoordOrigem().getNotacao(),
        destino: lance.getCoordDestino().getNotacao(),
        promocao: lance.getPromocao()
      })
    }

    return lances
  }

  private reproduzirLances(lances: LanceSalvo[]): void {
    for (const lance of lances) {
      if (this.getEstadoPartida() !== EstadoPartida.EM_CURSO) {
        throw new Error('O arquivo contém lances depois do fim da partida')
      }

      const peca = this.getTabuleiro().getPeca(new Coordenada(lance.origem))
      if (peca == null) {
        throw new Error(`Não existe peça na origem ${lance.origem}`)
      }

      this.realizarJogada(peca, new Coordenada(lance.destino))

      if (lance.promocao != null) {
        const tiposPromocao = [TipoPeca.CAVALO, TipoPeca.BISPO, TipoPeca.TORRE, TipoPeca.DAMA]
        if (!tiposPromocao.includes(lance.promocao)) {
          throw new Error('Tipo de promoção inválido no arquivo')
        }
        if (this.getEstadoPartida() !== EstadoPartida.AGUARDANDO_PROMOCAO) {
          throw new Error('O lance salvo não corresponde a uma promoção')
        }
        this.realizarPromocao(lance.promocao)
      } else if (this.getEstadoPartida() === EstadoPartida.AGUARDANDO_PROMOCAO) {
        throw new Error('O lance salvo não informa a promoção necessária')
      }
    }
  }

  getCapturadas(corJogador: CorPeca): TipoPeca[] {
    const pecas: TipoPeca[] = [];

    const meioLances: MeioLanceHistorico[] = this.listMeioLances(corJogador);
    for (const l of meioLances) {
      const pecaCapturada = l.getLanceRealizado().getPecaCapturada();
      if (pecaCapturada != null) {
        pecas.push(pecaCapturada);
      }
    }
    
    return pecas;
  }
  
  private listMeioLances(corJogador: CorPeca) {
    const meioLances: MeioLanceHistorico[] = []
    for (const lance of this.historico) {
      let meioLance: MeioLanceHistorico | null;
      meioLance = corJogador == CorPeca.BRANCO ? lance.getMeioLanceBranco() : lance.getMeioLancePreto();
      if (meioLance != null) {
        meioLances.push(meioLance);
      }
    }
    return meioLances;
  }

  getEstadoPartida(): EstadoPartida {
    return this.estadoPartida
  }

  getCoordenadaPromocao(): Coordenada {
    return this.coordenadaPromocao!
  }

  getCorPromocao(): CorPeca {
    return this.corPromocao!
  }

  getTabuleiro(): Tabuleiro {
    return this.tabuleiro
  }

  getJogadorDaVez(): CorPeca {
    return this.jogadorDaVez
  }

  getPontuacao(corJogador: CorPeca): number {
    let pontuacao: number = 0;
    const pecas: Peca[] = this.tabuleiro.pecasPorCor(corJogador);
    for (const p of pecas) {
      pontuacao += p.getPontuacao();
    } 
    return pontuacao;
  }

  desistir(corJogador: CorPeca): void {
    this.estadoPartida = corJogador === CorPeca.BRANCO
      ? EstadoPartida.DESISTENCIA_BRANCO
      : EstadoPartida.DESISTENCIA_PRETO
  }

  mudarJogadorDaVez(): void {
    this.jogadorDaVez = Utils.corInversa(this.jogadorDaVez)
  }

  realizarJogada(p: Peca, cDestino: Coordenada): void {
    if (this.jogadorDaVez !== p.getCor()) {
      throw new Error('Tentou mover peça sem estar na vez')
    }

    const lanceValido = p.lancesValidos().some(c => Utils.coordenadasIguais(c, cDestino))
    if (!lanceValido) {
      throw new Error('Tentou realizar uma jogada inválida')
    }

    if (this.precisaPromoverPeao(p, cDestino)) {
      this.promocao(p, cDestino)
    } else {
      this.finalizarJogada(p, cDestino, null)
    }
  }

  private finalizarJogada(p: Peca, cDestino: Coordenada, promocao: TipoPeca | null): void {
    const infoHistorico = this.tabuleiro.moverPeca(p, cDestino)
    if (promocao != null) {
      this.atualizarPeaoPromovido(p, cDestino, promocao)
    }

    this.atualizarContadores(p, infoHistorico.pecaCapturada)
    this.mudarJogadorDaVez()

    const tipoXeque = this.getTipoXeque(Utils.corInversa(p.getCor()))
    const lanceRealizado = new LanceRealizado(infoHistorico, tipoXeque, promocao)
    const instante = this.getInstanteDoJogo()
    this.cadastrarHistorico(lanceRealizado, instante, p)

    this.estadoPartida = this.checarEstadoPartida()
    if (this.estadoPartida !== EstadoPartida.EM_CURSO && this.estadoPartida !== EstadoPartida.AGUARDANDO_PROMOCAO) {
      console.log(this.estadoPartida)
    }
  }

  private atualizarPeaoPromovido(p: Peca, cDestino: Coordenada, promocao: TipoPeca): void {
    const novaPeca = Utils.criarPeca(promocao, p.getCor(), cDestino, this.tabuleiro)
    this.tabuleiro.getMatriz()[cDestino.getX()][cDestino.getY()] = novaPeca
  }

  private atualizarContadores(p: Peca, pCapturada: TipoPeca | null): void {
    if (pCapturada != null || p.getTipoPeca() === TipoPeca.PEAO) {
      this.contadorMeioLances = 0
    } else {
      this.contadorMeioLances++
    }

    if (p.getCor() === CorPeca.PRETO) {
      this.contadorLances++
    }
  }

  private getInstanteDoJogo(): InstanteDoJogo {
    return new InstanteDoJogo(
      this.tabuleiro.getMatriz(),
      this.jogadorDaVez,
      this.tabuleiro.getPassant(),
      this.contadorMeioLances,
      this.contadorLances
    )
  }

  private cadastrarHistorico(lanceRealizado: LanceRealizado, instante: InstanteDoJogo, p: Peca): void {
    const meioLance = new MeioLanceHistorico(lanceRealizado, instante)
    if (p.getCor() === CorPeca.BRANCO) {
      this.historico.push(new LanceCompletoHistorico(meioLance))
      return
    }

    const ultimoLanceCompleto = this.historico[this.historico.length - 1]
    ultimoLanceCompleto!.cadastrarMeioLancePreto(meioLance)
  }

  private getTipoXeque(cor: CorPeca): TipoXeque | null {
    if (!this.tabuleiro.estaEmXeque(cor)) {
      return null
    }
    return this.tabuleiro.todosLancesValidos(cor).length === 0
      ? TipoXeque.XEQUE_MATE
      : TipoXeque.XEQUE
  }

  promocao(p: Peca, cDestino: Coordenada): void {
    this.estadoPartida = EstadoPartida.AGUARDANDO_PROMOCAO
    this.coordenadaPromocao = cDestino
    this.corPromocao = p.getCor()
    this.promocaoPendente = (tipoPeca) => {
      try {
        if (tipoPeca === TipoPeca.REI || tipoPeca === TipoPeca.PEAO) {
          throw new Error('Tipo para promoção errado')
        }
        if (tipoPeca == null) {
          throw new Error('Promoção cancelada')
        }
        this.finalizarJogada(p, cDestino, tipoPeca)
      } catch (erro) {
        console.log(erro instanceof Error ? erro.message : erro)
        this.estadoPartida = EstadoPartida.EM_CURSO
      }
    }
  }

  realizarPromocao(tipoPeca: TipoPeca | null): void {
    if (this.promocaoPendente == null) {
      throw new Error('Nenhuma promoção pendente')
    }

    const promocaoPendente = this.promocaoPendente
    promocaoPendente(tipoPeca)
    this.coordenadaPromocao = null
    this.corPromocao = null
    this.promocaoPendente = null
  }

  private precisaPromoverPeao(p: Peca, cDestino: Coordenada): boolean {
    if (p instanceof Peao) {
      const yFinal = p.getCor() === CorPeca.PRETO ? 7 : 0
      return cDestino.getY() === yFinal
    }
    return false
  }

  private checarEstadoPartida(): EstadoPartida {
    const cor = this.jogadorDaVez
    const pecasJogadorDaVez = this.tabuleiro.pecasPorCor(cor)
    const lancesDaVez = this.tabuleiro.todosLancesValidos(pecasJogadorDaVez)

    const xequeMateAfogamento = this.checarXequeMateAfogamento(lancesDaVez, cor)
    if (xequeMateAfogamento != null) {
      return xequeMateAfogamento
    }

    const todasPecas = [
      ...pecasJogadorDaVez,
      ...this.tabuleiro.pecasPorCor(Utils.corInversa(cor))
    ]
    const faltaMaterial = this.checarFaltaMaterial(todasPecas)
    if (faltaMaterial != null) {
      return faltaMaterial
    }

    const repeticaoTripla = this.checarRepeticaoTripla()
    if (repeticaoTripla != null) {
      return repeticaoTripla
    }

    if (this.contadorMeioLances >= 100) {
      return EstadoPartida.EMPATE_50_LANCES
    }

    return EstadoPartida.EM_CURSO
  }

  private checarXequeMateAfogamento(lancesDaVez: Coordenada[], cor: CorPeca): EstadoPartida | null {
    if (lancesDaVez.length !== 0) {
      return null
    }
    if (this.tabuleiro.estaEmXeque(cor)) {
      return cor === CorPeca.BRANCO ? EstadoPartida.VITORIA_PRETO : EstadoPartida.VITORIA_BRANCO
    }
    return EstadoPartida.EMPATE_AFOGAMENTO
  }

  private checarFaltaMaterial(todasPecas: Peca[]): EstadoPartida | null {
    const maisDeTresPecas = todasPecas.length > 3
    let soReisBisposMesmaDiagonal = true
    let diagonalQueAtua = -1

    for (const peca of todasPecas) {
      const tipo = peca.getTipoPeca()
      if (tipo === TipoPeca.PEAO || tipo === TipoPeca.TORRE || tipo === TipoPeca.DAMA) {
        return null
      }

      if (tipo !== TipoPeca.REI && tipo !== TipoPeca.BISPO) {
        soReisBisposMesmaDiagonal = false
      }

      if (soReisBisposMesmaDiagonal && tipo === TipoPeca.BISPO) {
        const c = peca.getCoordenada()
        const diagonalBispo = (c.getX() + c.getY()) % 2
        if (diagonalQueAtua === -1) {
          diagonalQueAtua = diagonalBispo
        } else if (diagonalQueAtua !== diagonalBispo) {
          soReisBisposMesmaDiagonal = false
        }
      }

      if (maisDeTresPecas && !soReisBisposMesmaDiagonal) {
        return null
      }
    }

    return EstadoPartida.EMPATE_MATERIAL
  }

  private checarRepeticaoTripla(): EstadoPartida | null {
    const todosFens: string[] = [Jogo.chaveRepeticaoInicial]
    for (const lance of this.historico) {
      const lanceBranco = lance.getMeioLanceBranco()
      const lancePreto = lance.getMeioLancePreto()
      todosFens.push(lanceBranco.getInstanteDoJogo().getChaveParaRepeticao())
      if (lancePreto != null) {
        todosFens.push(lancePreto.getInstanteDoJogo().getChaveParaRepeticao())
      }
    }

    while (todosFens.length > 0) {
      const fen = todosFens[0]
      const frequencia = todosFens.filter(item => item === fen).length
      if (frequencia >= 3) {
        return EstadoPartida.EMPATE_TRIPLA_REPETICAO
      }
      for (let i = todosFens.length - 1; i >= 0; i--) {
        if (todosFens[i] === fen) {
          todosFens.splice(i, 1)
        }
      }
    }

    return null
  }
}
