import { useId, useRef, useState } from 'react'
import type { StoryChapter } from '../../content/ourStory'
import { showPerspective } from '../../content/ourStory'
import { StoryPicture } from './StoryPicture'

type Side = 'his' | 'her'
type Perspectives = Extract<StoryChapter, { type: 'proposal' }>['perspectives']
type Selection = { side: Side; open: boolean }

export function StoryProposalPerspectives({ perspectives, preview }: { perspectives: Perspectives; preview: boolean }) {
  const panelId = useId()
  const headingId = useId()
  const buttons = useRef<Partial<Record<Side, HTMLButtonElement | null>>>({})
  const [selection, setSelection] = useState<Selection | null>(null)

  const visible = (['his', 'her'] as const).flatMap((side) => {
    const perspective = perspectives[side]
    return perspective && showPerspective(perspective, preview) ? [{ side, perspective }] : []
  })
  const selected = visible.find(({ side }) => side === selection?.side)
  const other = visible.find(({ side }) => side !== selection?.side)
  const isOpen = !!selection?.open && !!selected

  function toggle(side: Side) {
    setSelection((current) => ({ side, open: current?.side !== side || !current.open }))
  }

  function closeReader(side: Side) {
    setSelection({ side, open: false })
    buttons.current[side]?.focus()
  }

  function switchReader(side: Side) {
    setSelection({ side, open: true })
    buttons.current[side]?.focus()
  }

  if (!visible.length) return null

  return (
    <>
      <div className="story-perspectives">
        {visible.map(({ side, perspective }) => {
          const expanded = isOpen && selected?.side === side
          const action = expanded ? 'Close My Story' : 'Read My Story'
          const excerpt = perspective.excerpt ?? perspective.paragraphs?.find((paragraph) => paragraph.trim())

          return (
            <article key={side} className="story-perspective-preview" data-perspective={side} data-story-reveal>
              <h3>{perspective.title}</h3>
              <p className="story-perspective-name">{perspective.name}</p>
              {perspective.portrait && (
                <div className="story-perspective-portrait"><StoryPicture photo={perspective.portrait} /></div>
              )}
              {excerpt && <p className="story-perspective-excerpt">{excerpt}</p>}
              <button ref={(button) => { buttons.current[side] = button }} type="button"
                className="story-perspective-button" aria-expanded={expanded} aria-controls={panelId}
                aria-label={action + ' (' + perspective.name + ')'} onClick={() => toggle(side)}>
                {action} <span aria-hidden="true">{expanded ? '−' : '+'}</span>
              </button>
            </article>
          )
        })}
      </div>

      <div id={panelId} className="story-perspective-panel" data-open={isOpen}
        role="region" aria-labelledby={selected ? headingId : undefined} aria-hidden={!isOpen} inert={!isOpen}>
        <div className="story-perspective-panel-clip">
          {selected && (
            <article className="story-perspective-reader" data-perspective={selected.side}>
              <div className="story-perspective-reader-copy" key={selected.side}>
                <h3 id={headingId}>{selected.perspective.name}’s Proposal Story</h3>
                {selected.perspective.paragraphs?.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
                {!!selected.perspective.photos?.length && (
                  <div className="story-feature-photos">
                    {selected.perspective.photos.map((photo, index) => <StoryPicture key={index} photo={photo} />)}
                  </div>
                )}
                {selected.perspective.signature && <p className="story-signature">{selected.perspective.signature}</p>}
                <div className="story-perspective-reader-actions">
                  <button type="button" className="story-perspective-button" onClick={() => closeReader(selected.side)}>
                    Close Story
                  </button>
                  {other && (
                    <button type="button" className="story-perspective-button" onClick={() => switchReader(other.side)}>
                      Read {other.perspective.name}’s Story
                    </button>
                  )}
                </div>
              </div>
            </article>
          )}
        </div>
      </div>
    </>
  )
}
