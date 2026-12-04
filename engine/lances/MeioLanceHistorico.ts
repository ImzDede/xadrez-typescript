import { InstanteDoJogo } from './InstanteDoJogo'
import { LanceRealizado } from './LanceRealizado'

export class MeioLanceHistorico {
  constructor(
    private readonly lanceRealizado: LanceRealizado,
    private readonly instanteDoJogo: InstanteDoJogo
  ) {}

  getLanceRealizado(): LanceRealizado {
    return this.lanceRealizado
  }

  getInstanteDoJogo(): InstanteDoJogo {
    return this.instanteDoJogo
  }
}
