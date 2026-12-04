import { MeioLanceHistorico } from './MeioLanceHistorico'

export class LanceCompletoHistorico {
  private meioLancePreto: MeioLanceHistorico | null = null

  constructor(private readonly meioLanceBranco: MeioLanceHistorico) {}

  getMeioLanceBranco(): MeioLanceHistorico {
    return this.meioLanceBranco
  }

  cadastrarMeioLancePreto(meioLancePreto: MeioLanceHistorico): void {
    if (this.meioLancePreto != null) {
      throw new Error('Tentou cadastrar lance já cadastrado')
    }
    this.meioLancePreto = meioLancePreto
  }

  getMeioLancePreto(): MeioLanceHistorico | null {
    return this.meioLancePreto
  }
}
