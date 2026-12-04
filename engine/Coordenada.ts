export class Coordenada {
  private x: number
  private y: number

  constructor(x: number, y: number)
  constructor(notacao: string)
  constructor(xOuNotacao: number | string, y?: number) {
    if (typeof xOuNotacao === 'string') {
      const coluna = xOuNotacao.charAt(0)
      const linha = xOuNotacao.charAt(1)
      this.x = 'abcdefgh'.indexOf(coluna)
      this.y = 8 - Number(linha)
    } else {
      this.x = xOuNotacao
      this.y = y!
    }
  }

  getX(): number {
    return this.x
  }

  setX(x: number): void {
    this.x = x
  }

  getY(): number {
    return this.y
  }

  setY(y: number): void {
    this.y = y
  }

  getColunaNotacao(): string {
    return 'abcdefgh'.charAt(this.x)
  }

  getLinhaNotacao(): number {
    return 8 - this.y
  }

  getNotacao(): string {
    return `${this.getColunaNotacao()}${this.getLinhaNotacao()}`
  }
}
