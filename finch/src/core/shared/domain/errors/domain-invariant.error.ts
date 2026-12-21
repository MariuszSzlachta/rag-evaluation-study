export class DomainInvariantError<Code extends string = string> extends Error {
  public constructor(
    public readonly code: Code,
    message: string,
  ) {
    super(message);
    this.name = "DomainInvariantError";
  }
}
