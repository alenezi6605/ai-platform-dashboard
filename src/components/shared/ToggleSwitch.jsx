export default function ToggleSwitch({ checked, onChange, id, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        style={{
          width: 44,
          height: 24,
          borderRadius: 9999,
          background: checked ? '#C19B4D' : '#E8E4DE',
          position: 'relative',
          transition: 'background 0.2s ease',
          flexShrink: 0,
          cursor: 'pointer',
          border: 'none',
        }}
      >
        <span
          style={{
            position: 'absolute',
            top: 3,
            left: checked ? 23 : 3,
            width: 18,
            height: 18,
            borderRadius: '50%',
            background: '#fff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            transition: 'left 0.2s ease',
          }}
        />
      </button>
      {label && (
        <label htmlFor={id} style={{ fontSize: 13, color: '#6B6B6B', cursor: 'pointer' }}>
          {label}
        </label>
      )}
    </div>
  );
}
