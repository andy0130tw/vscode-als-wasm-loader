// Samples:
// standard-library-2.3 -> ['sample-library', [2, 3]]
// foo-1..3 -> ['foo-1..3', []]
// foo-2.3-4.5 -> ['foo-2.3', [4, 5]]
export function parseLibName(text: string): [string, string[]] {
  const cs = Array.from(text)
  let i = cs.length - 1
  for (; i >= 0; i--) {
    const c = cs[i]
    if (!(c == '.' || (c >= '0' && c <= '9'))) break
  }
  if (cs[i] == '-') {
    const nn = text.slice(0, i)
    const vv = text.slice(i + 1).split('.')
    if (vv.every(x => !!x)) return [nn, vv]
  }
  return [text, []]
}

// Sample:
// error: [LibraryError]
// Library 'xxxx' not found.
// Add the path to its .agda-lib file to
//   '/Users/qbane/.config/agda/libraries-2.8.0'
// to install.
// Installed libraries:
//   standard-library-2.3
//     (/Users/qbane/.config/agda/stdlib/standard-library.agda-lib)
//   cubical-0.9 (/Users/qbane/.config/agda/cubical/cubical.agda-lib)

// Last section when none is installed:
// Installed libraries:
//   (none)

export function parseLibraryErrorString(text: string) {
  let exec
  const re1 = /\.agda-lib file to\s+'([^']+)'/
  exec = re1.exec(text)
  const pathToLibs = JSON.parse('"' + exec?.[1].replace(/"/g, '\"') + '"')

  const re2 = /\nInstalled libraries:\n/g
  re2.lastIndex = re1.lastIndex
  exec = re2.exec(text)

  const libs: { name: [string, string[]], path: string }[] = []
  const re3 = /^ *(\S+)\s+\(([^]+?)\)$/mg
  re3.lastIndex = re2.lastIndex
  while (exec = re3.exec(text)) {
    libs.push({ name: parseLibName(exec[1]), path: exec[2] })
  }

  return { pathToLibs, libs }
}
