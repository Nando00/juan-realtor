export async function resolve(specifier, context, nextResolve) {
  const needsExtension =
    (specifier.startsWith("./") || specifier.startsWith("../")) &&
    !/\.[cm]?[jt]s$|\.json$|\.mjs$|\.cjs$/i.test(specifier);
  if (needsExtension) return nextResolve(`${specifier}.ts`, context);
  return nextResolve(specifier, context);
}
