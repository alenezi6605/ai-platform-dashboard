export default function EmptyState({ icon: Icon, title, sub, cta }) {
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '64px 24px',
        textAlign: 'center',
      }}
    >
      {Icon && (
        <Icon
          size={40}
          color="#E8E4DE"
          strokeWidth={1.75}
          style={{ marginBottom: 16 }}
          aria-hidden="true"
        />
      )}
      {title && (
        <p style={{ fontSize: 15, fontWeight: 700, color: '#0E0E0E', marginBottom: 6 }}>
          {title}
        </p>
      )}
      {sub && (
        <p style={{ fontSize: 13, fontWeight: 400, color: '#6B6B6B', marginBottom: cta ? 20 : 0 }}>
          {sub}
        </p>
      )}
      {cta}
    </div>
  );
}
