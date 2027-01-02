const TOKENS = /("[^"]*"|'[^']*')|\b(\d+(?:\.\d+)?)\b|\b(const|let|var|new|class|extends|constructor|static|get|super|this|self|return|if|else|for|while|in|of|try|catch|except|finally|with|def|import|from|assert|async|await|pass|and|or|not|is|None|null|lambda|SELECT|FROM|WHERE|JOIN|LEFT|ON|ORDER|GROUP|BY|LIMIT|HAVING|OVER|LIKE|DISTINCT|AS)\b/g

/** Code with quiet colours for text, numbers and the words of the language. */
export function CodeText({ children }: { children: string }) {
  const parts = []
  let from = 0
  for (const match of children.matchAll(TOKENS)) {
    parts.push(children.slice(from, match.index))
    parts.push(<span key={match.index} className={match[1] ? 'code-text' : match[2] ? 'code-number' : 'code-word'}>{match[0]}</span>)
    from = match.index + match[0].length
  }
  return <>{parts}{children.slice(from)}</>
}
