import { DomainInvariantError } from "#shared/domain/errors/domain-invariant.error";

export class HeadingPath {
  private constructor(private readonly segments: readonly string[]) {
    Object.freeze(this);
  }

  public static create(segments: readonly string[]): HeadingPath {
    if (HeadingPath.containsInvalidSegment(segments)) {
      throw new DomainInvariantError(
        "INVALID_HEADING_PATH",
        "Heading path segments must be non-empty strings without NUL characters.",
      );
    }

    return new HeadingPath(Object.freeze([...segments]));
  }

  public toArray(): readonly string[] {
    return this.segments;
  }

  private static containsInvalidSegment(segments: readonly string[]): boolean {
    return segments.some((segment) => segment.trim().length === 0 || segment.includes("\0"));
  }
}
