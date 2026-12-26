import { useEffect, useRef, useState } from 'react'
import { MaintenancePage } from '../../features/site/MaintenancePage.tsx'

const WIDTH = 1280
const HEIGHT = 800

export function VisitorPreview({ until, message }: { until: number | null; message: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0)
  useEffect(() => {
    const watch = new ResizeObserver(([entry]) => setScale(entry!.contentRect.width / WIDTH))
    watch.observe(box.current!)
    return () => watch.disconnect()
  }, [])
  return (
    <div className="adm-preview" ref={box} style={{ height: HEIGHT * scale }}>
      <div inert style={{ width: WIDTH, height: HEIGHT, transform: `scale(${scale})` }}>
        <MaintenancePage user={null} until={until} message={message} />
      </div>
    </div>
  )
}
