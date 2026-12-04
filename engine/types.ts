import type { Coordenada } from './Coordenada'
import type { Peca } from './pecas/Peca'
import type { Rei } from './pecas/Rei'

export enum CorPeca {
  BRANCO,
  PRETO
}

export enum TipoPeca {
  PEAO,
  CAVALO,
  BISPO,
  TORRE,
  DAMA,
  REI
}

export enum TipoRoque {
  MAIOR,
  MENOR
}

export enum TipoXeque {
  XEQUE,
  XEQUE_MATE
}

export enum EstadoPartida {
  EM_CURSO,
  AGUARDANDO_PROMOCAO,
  VITORIA_BRANCO,
  VITORIA_PRETO,
  DESISTENCIA_BRANCO,
  DESISTENCIA_PRETO,
  EMPATE_AFOGAMENTO,
  EMPATE_MATERIAL,
  EMPATE_TRIPLA_REPETICAO,
  EMPATE_50_LANCES
}

export type LanceSalvo = {
  readonly origem: string
  readonly destino: string
  readonly promocao: TipoPeca | null
}

export type PecaTipoCor = {
  readonly tipoPeca: TipoPeca
  readonly corPeca: CorPeca
}

export type MatrizTabuleiroReis = {
  readonly matrizPecas: Array<Array<Peca | null>>
  readonly reiBranco: Rei
  readonly reiPreto: Rei
}

export type MatrizPecaTipoCorEDireitosRoque = {
  readonly matrizPecaTipoCor: Array<Array<PecaTipoCor | null>>
  readonly direitosRoque: boolean[][]
}

export type InfoTabuleiroEHistorico = {
  readonly peca: TipoPeca
  readonly coordOrigem: Coordenada
  readonly pecaCapturada: TipoPeca | null
  readonly coordDestino: Coordenada
  readonly informarColuna: boolean
  readonly informarLinha: boolean
  readonly passant: boolean
  readonly tipoRoque: TipoRoque | null
}

export type InformarColunaLinha = {
  readonly informarColuna: boolean
  readonly informarLinha: boolean
}
