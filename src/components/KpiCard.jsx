function KpiCard({ icon, label, value, tone = 'violet' }) {
  return (
    <article className="kpi-card">
      <span className={`kpi-icon kpi-icon-${tone}`} aria-hidden="true">
        {icon}
      </span>
      <div>
        <p className="kpi-label">{label}</p>
        <p className="kpi-value">{value}</p>
      </div>
    </article>
  )
}

export default KpiCard
