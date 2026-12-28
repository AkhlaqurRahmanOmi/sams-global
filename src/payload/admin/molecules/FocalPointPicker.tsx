'use client'

export type FocalPointPickerProps = {
  x: number
  y: number
  zoom: number
  disabled?: boolean
  onChange: (next: { x: number; y: number; zoom: number }) => void
}

/** Focal point X/Y and zoom range controls for cropped photos (spec 19 AD-3, Task C3). */
export function FocalPointPicker({
  x,
  y,
  zoom,
  disabled = false,
  onChange,
}: FocalPointPickerProps) {
  return (
    <div className="c-adm-focal">
      <label className="c-adm-focal__field">
        <span className="c-adm-focal__label">Focal point, left to right: {Math.round(x)}%</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={x}
          disabled={disabled}
          className="c-adm-focal__range"
          onChange={(e) =>
            onChange({ x: Number(e.target.value), y, zoom })
          }
        />
      </label>

      <label className="c-adm-focal__field">
        <span className="c-adm-focal__label">Focal point, top to bottom: {Math.round(y)}%</span>
        <input
          type="range"
          min={0}
          max={100}
          step={1}
          value={y}
          disabled={disabled}
          className="c-adm-focal__range"
          onChange={(e) =>
            onChange({ x, y: Number(e.target.value), zoom })
          }
        />
      </label>

      <label className="c-adm-focal__field">
        <span className="c-adm-focal__label">Zoom: {Math.round(zoom * 100)}%</span>
        <input
          type="range"
          min={1}
          max={1.8}
          step={0.05}
          value={zoom}
          disabled={disabled}
          className="c-adm-focal__range"
          onChange={(e) =>
            onChange({ x, y, zoom: Number(e.target.value) })
          }
        />
      </label>
    </div>
  )
}
