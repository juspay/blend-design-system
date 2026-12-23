import { useEffect, useRef, useState, type ReactNode } from 'react'

/**
 * Demo-only helper for visually checking accessibility wiring (issue #1889).
 *
 * Wraps a component and shows, below it, what assistive technology is given:
 * the target element's accessible name and where it comes from, its
 * description (aria-describedby), aria-invalid, every live region inside the
 * wrapper, and a log of alerts as they are inserted.
 *
 * The name is an approximation of the accname algorithm, good enough to tell
 * "named by aria-label" from "placeholder only". Use the Accessibility pane in
 * Chrome DevTools, or VoiceOver, for the exact result.
 */

type NameResult = { name: string; source: string; warn?: boolean }

const textOfIds = (ids: string) =>
    ids
        .split(/\s+/)
        .filter(Boolean)
        .map((id) => {
            const node = document.getElementById(id)
            return node
                ? { id, text: node.textContent?.trim() ?? '' }
                : { id, text: null }
        })

const accessibleName = (el: HTMLElement): NameResult => {
    const labelledBy = el.getAttribute('aria-labelledby')
    if (labelledBy) {
        return {
            name: textOfIds(labelledBy)
                .map((p) => p.text ?? `⚠ missing #${p.id}`)
                .join(' '),
            source: 'aria-labelledby',
        }
    }
    const ariaLabel = el.getAttribute('aria-label')
    if (ariaLabel) return { name: ariaLabel, source: 'aria-label' }
    const labels = (el as HTMLInputElement).labels
    if (labels && labels.length > 0) {
        return {
            name: Array.from(labels)
                .map((l) => l.textContent?.trim())
                .join(' '),
            source: '<label>',
        }
    }
    const title = el.getAttribute('title')
    if (title) return { name: title, source: 'title' }
    const placeholder = el.getAttribute('placeholder')
    if (placeholder) {
        return {
            name: placeholder,
            source: 'placeholder only — lost once the user types',
            warn: true,
        }
    }
    const role = el.getAttribute('role')
    if (role === 'tab' || el.tagName === 'BUTTON') {
        return { name: el.textContent?.trim() ?? '', source: 'content' }
    }
    return { name: '', source: 'none', warn: true }
}

type Snapshot = {
    tag: string
    role: string | null
    name: NameResult
    describedBy: { id: string; text: string | null }[]
    invalid: string | null
    selected: string | null
    liveRegions: {
        role: string | null
        live: string | null
        text: string
        conflict: boolean
    }[]
}

const takeSnapshot = (
    container: HTMLElement,
    target: string,
    activeOnly: boolean
): Snapshot | null => {
    const candidates = Array.from(
        container.querySelectorAll<HTMLElement>(target)
    )
    const el = activeOnly
        ? (candidates.find((c) => c === document.activeElement) ??
          candidates.find((c) => c.getAttribute('aria-selected') === 'true') ??
          candidates[0])
        : candidates[0]
    const liveRegions = Array.from(
        container.querySelectorAll<HTMLElement>(
            '[role="alert"], [role="status"], [aria-live]'
        )
    ).map((node) => {
        const role = node.getAttribute('role')
        const live = node.getAttribute('aria-live')
        return {
            role,
            live,
            text: node.textContent?.trim() ?? '',
            conflict: role === 'alert' && live !== null && live !== 'assertive',
        }
    })
    if (!el) {
        return {
            tag: '—',
            role: null,
            name: { name: '', source: 'target not found', warn: true },
            describedBy: [],
            invalid: null,
            selected: null,
            liveRegions,
        }
    }
    return {
        tag: el.tagName.toLowerCase(),
        role: el.getAttribute('role'),
        name: accessibleName(el),
        describedBy: textOfIds(el.getAttribute('aria-describedby') ?? ''),
        invalid: el.getAttribute('aria-invalid'),
        selected: el.getAttribute('aria-selected'),
        liveRegions,
    }
}

type A11yReadoutProps = {
    children: ReactNode
    /** CSS selector for the element to inspect inside the wrapper. */
    target?: string
    /**
     * Inspect the focused match (or the selected one, for tabs) instead of
     * the first match.
     */
    followFocus?: boolean
}

const Row = ({ label, children }: { label: string; children: ReactNode }) => (
    <div className="flex gap-2">
        <span className="w-28 shrink-0 text-gray-500">{label}</span>
        <span className="min-w-0 break-words">{children}</span>
    </div>
)

const A11yReadout = ({
    children,
    target = 'input, textarea',
    followFocus = false,
}: A11yReadoutProps) => {
    const containerRef = useRef<HTMLDivElement>(null)
    const [snapshot, setSnapshot] = useState<Snapshot | null>(null)
    const [alertLog, setAlertLog] = useState<string[]>([])

    useEffect(() => {
        const container = containerRef.current
        if (!container) return
        const refresh = () =>
            setSnapshot(takeSnapshot(container, target, followFocus))
        refresh()

        const logInsertedAlerts = (nodes: NodeList) => {
            nodes.forEach((node) => {
                if (!(node instanceof HTMLElement)) return
                const alerts = node.matches('[role="alert"]')
                    ? [node]
                    : Array.from(node.querySelectorAll('[role="alert"]'))
                alerts.forEach((a) => {
                    const time = new Date().toLocaleTimeString('en-GB')
                    setAlertLog((log) =>
                        [
                            `${time}  alert inserted: “${a.textContent?.trim()}”`,
                            ...log,
                        ].slice(0, 5)
                    )
                })
            })
        }

        const observer = new MutationObserver((mutations) => {
            mutations.forEach((m) => logInsertedAlerts(m.addedNodes))
            refresh()
        })
        observer.observe(container, {
            subtree: true,
            childList: true,
            attributes: true,
            characterData: true,
        })
        container.addEventListener('input', refresh)
        container.addEventListener('focusin', refresh)
        container.addEventListener('keyup', refresh)
        return () => {
            observer.disconnect()
            container.removeEventListener('input', refresh)
            container.removeEventListener('focusin', refresh)
            container.removeEventListener('keyup', refresh)
        }
    }, [target, followFocus])

    return (
        <div className="space-y-3">
            <div ref={containerRef}>{children}</div>
            {snapshot && (
                <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50 p-3 font-mono text-xs text-gray-800 space-y-1">
                    <Row label="element">
                        {snapshot.tag}
                        {snapshot.role ? ` role="${snapshot.role}"` : ''}
                        {snapshot.selected !== null
                            ? ` aria-selected="${snapshot.selected}"`
                            : ''}
                    </Row>
                    <Row label="name">
                        <span
                            className={
                                snapshot.name.warn
                                    ? 'text-amber-700'
                                    : 'text-green-700'
                            }
                        >
                            {snapshot.name.name
                                ? `“${snapshot.name.name}”`
                                : '(none)'}{' '}
                            <span className="text-gray-500">
                                via {snapshot.name.source}
                            </span>
                        </span>
                    </Row>
                    <Row label="description">
                        {snapshot.describedBy.length === 0
                            ? '(none)'
                            : snapshot.describedBy.map((d) => (
                                  <span
                                      key={d.id}
                                      className={
                                          d.text === null
                                              ? 'text-red-700'
                                              : undefined
                                      }
                                  >
                                      {d.text === null
                                          ? `⚠ #${d.id} not in DOM `
                                          : `“${d.text}” `}
                                  </span>
                              ))}
                    </Row>
                    {snapshot.invalid !== null && (
                        <Row label="aria-invalid">{snapshot.invalid}</Row>
                    )}
                    <Row label="live regions">
                        {snapshot.liveRegions.length === 0
                            ? '(none)'
                            : snapshot.liveRegions.map((r, i) => (
                                  <div
                                      key={i}
                                      className={
                                          r.conflict
                                              ? 'text-red-700'
                                              : undefined
                                      }
                                  >
                                      {r.role ? `role="${r.role}" ` : ''}
                                      {r.live
                                          ? `aria-live="${r.live}" `
                                          : 'aria-live absent '}
                                      {r.conflict ? '⚠ conflicting ' : ''}“
                                      {r.text}”
                                  </div>
                              ))}
                    </Row>
                    <Row label="alert log">
                        {alertLog.length === 0
                            ? '(no alerts inserted yet)'
                            : alertLog.map((line, i) => (
                                  <div key={i}>{line}</div>
                              ))}
                    </Row>
                </div>
            )}
        </div>
    )
}

export default A11yReadout
