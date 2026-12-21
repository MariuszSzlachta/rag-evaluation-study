// Copies typed plain DTOs before recursively freezing the owned graph.
export const copyFrozenData = <Value>(value: Value): Value => {
  const copy = structuredClone(value);
  const freeze = (node: unknown): void => {
    if (node !== null && typeof node === "object") {
      Object.values(node).forEach(freeze);
      Object.freeze(node);
    }
  };
  freeze(copy);
  return copy;
};
