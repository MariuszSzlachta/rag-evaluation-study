export interface OllamaEmbedCommand {
  readonly inputs: string | readonly string[];
  readonly keepAlive: string;
  readonly model: string;
  readonly timeoutMilliseconds: number;
  readonly truncate: false;
}
