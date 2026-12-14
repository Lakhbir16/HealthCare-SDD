export default function StatCard({ title, value, subtitle, icon: Icon, iconBg, iconColor }) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {subtitle && <div className="stat-sub">{subtitle}</div>}
      </div>
      <div className="stat-icon" style={{ backgroundColor: iconBg, color: iconColor }}>
        <Icon size={22} />
      </div>
    </div>
  )
}
