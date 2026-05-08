import { useState } from 'react'
import type { CodeSnippet } from '../../data/types'

export function CodeBlock({ code }: { code: CodeSnippet }) {
  const [copied, setCopied] = useState(false)

  function handleCopy() {
    navigator.clipboard.writeText(code.snippet)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }

  return (
    <div className="relative mt-4">
      <div className="flex items-center justify-between px-4 py-2 bg-bg border border-border rounded-t-lg">
        <span className="font-mono text-xs text-muted">{code.language}</span>
        <button onClick={handleCopy} className="text-xs text-muted hover:text-text transition-colors">
          {copied ? 'Copied!' : 'Copy'}
        </button>
      </div>
      <pre className="bg-bg border border-t-0 border-border rounded-b-lg p-4 overflow-x-auto font-mono text-xs leading-relaxed text-text">
        <code>{code.snippet}</code>
      </pre>
    </div>
  )
}
