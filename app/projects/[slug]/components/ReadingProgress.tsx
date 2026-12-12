export default function ReadingProgress({ progress }: { progress: number }) {
  return (
    <div className="project-reading-progress" aria-hidden="true">
      <div style={{ width: `${progress}%` }} />
    </div>
  )
}
