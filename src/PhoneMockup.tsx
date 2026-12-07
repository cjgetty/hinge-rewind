import type { ReactNode, Ref } from 'react'

export function PhoneMockup({ children, viewportRef }: { children: ReactNode; viewportRef: Ref<HTMLDivElement> }) {
  return (
    <div className="device-stage">
      <div className="device-case">
        <div className="device-buttons" aria-hidden="true"><i /><i /><i /></div>
        <div className="device-glass">
          <div className="device-status" aria-hidden="true">
            <span className="device-time">9:41</span>
            <span className="device-island"><i /></span>
            <span className="device-indicators"><i /><i /><i /></span>
          </div>
          <div className="device-viewport" ref={viewportRef}>{children}</div>
          <div className="device-home" aria-hidden="true"><span /></div>
        </div>
      </div>
    </div>
  )
}
