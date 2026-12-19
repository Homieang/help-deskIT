import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
} from 'chart.js'
import { Bar, Doughnut, Line, Pie, Radar } from 'react-chartjs-2'

ChartJS.register(
  ArcElement,
  BarElement,
  CategoryScale,
  Filler,
  Legend,
  LinearScale,
  LineElement,
  PointElement,
  RadialLinearScale,
  Tooltip,
)

const palette = ['#3478e5', '#20a4c7', '#f0b547', '#e77975', '#6b9ce8', '#43a67a']

function ChartCard({ id, title, children }) {
  return (
    <section className="dashboard-chart-card" id={id}>
      <h2>{title}</h2>
      <div className="dashboard-chart">{children}</div>
    </section>
  )
}

function createChartOptions({ dark, rtl }) {
  const textColor = dark ? '#a9bed7' : '#71839a'
  const gridColor = dark ? '#2b405b' : '#e8eef6'
  const chartBackground = dark ? '#17263a' : '#ffffff'

  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: textColor,
          boxWidth: 9,
          boxHeight: 9,
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 18,
          font: { family: 'Inter, system-ui, sans-serif', size: 10 },
        },
      },
    },
  }
  const axisOptions = {
    ...baseOptions,
    plugins: { ...baseOptions.plugins, legend: { display: false } },
    scales: {
      x: {
        grid: { display: false },
        ticks: { color: textColor, font: { size: 10 } },
        border: { display: false },
      },
      y: {
        beginAtZero: true,
        grid: { color: gridColor },
        ticks: { precision: 0, color: textColor, font: { size: 10 } },
        border: { display: false },
      },
    },
  }
  const radarOptions = {
    ...baseOptions,
    scales: {
      r: {
        beginAtZero: true,
        ticks: { precision: 0, display: false },
        grid: { color: gridColor },
        angleLines: { color: gridColor },
        pointLabels: { color: textColor, font: { size: 10 } },
      },
    },
  }
  const legendOptions = rtl
    ? {
        ...baseOptions,
        plugins: {
          ...baseOptions.plugins,
          legend: { ...baseOptions.plugins.legend, rtl: true, textDirection: 'rtl' },
        },
      }
    : baseOptions

  return {
    chartBackground,
    axisOptions,
    radarOptions,
    legendOptions,
  }
}

function createChartData({ charts, titles, dark, chartBackground }) {
  const status = {
    labels: charts.status.labels,
    datasets: [{
      data: charts.status.values,
      backgroundColor: ['#f0b547', '#3478e5', '#43a67a', '#8b9bb1'],
      borderColor: chartBackground,
      borderWidth: 3,
      hoverOffset: 5,
    }],
  }
  const priority = {
    labels: charts.priority.labels,
    datasets: [{
      data: charts.priority.values,
      backgroundColor: ['#e77975', '#f0a256', '#3478e5', '#43a67a'],
      borderColor: chartBackground,
      borderWidth: 3,
      hoverOffset: 5,
    }],
  }
  const category = {
    labels: charts.category.labels,
    datasets: [{
      data: charts.category.values,
      backgroundColor: palette,
      borderRadius: 6,
      maxBarThickness: 34,
    }],
  }
  const monthly = {
    labels: charts.monthly.labels,
    datasets: [{
      data: charts.monthly.values,
      borderColor: '#3478e5',
      backgroundColor: dark ? 'rgba(76, 142, 235, 0.22)' : 'rgba(52, 120, 229, 0.12)',
      fill: true,
      tension: 0.35,
      pointRadius: 3,
      pointHoverRadius: 5,
      pointBackgroundColor: '#3478e5',
    }],
  }
  const department = {
    labels: charts.department.labels,
    datasets: [{
      label: titles.department,
      data: charts.department.values,
      borderColor: '#3478e5',
      backgroundColor: dark ? 'rgba(76, 142, 235, 0.22)' : 'rgba(52, 120, 229, 0.16)',
      pointBackgroundColor: '#20a4c7',
      pointBorderColor: chartBackground,
      pointRadius: 3,
    }],
  }

  return { status, priority, category, monthly, department }
}

function DashboardCharts({ charts, titles, sectionIds, rtl, dark = false }) {
  const {
    chartBackground,
    axisOptions,
    radarOptions,
    legendOptions,
  } = createChartOptions({ dark, rtl })
  const chartData = createChartData({
    charts,
    titles,
    dark,
    chartBackground,
  })

  return (
    <div className="dashboard-charts-grid">
      <ChartCard title={titles.status}>
        <Pie data={chartData.status} options={legendOptions} />
      </ChartCard>
      <ChartCard title={titles.priority}>
        <Doughnut
          data={chartData.priority}
          options={{ ...legendOptions, cutout: '66%' }}
        />
      </ChartCard>
      <ChartCard id={sectionIds.categories} title={titles.category}>
        <Bar data={chartData.category} options={axisOptions} />
      </ChartCard>
      <ChartCard title={titles.monthly}>
        <Line data={chartData.monthly} options={axisOptions} />
      </ChartCard>
      <ChartCard id={sectionIds.departments} title={titles.department}>
        <Radar data={chartData.department} options={radarOptions} />
      </ChartCard>
    </div>
  )
}

export default DashboardCharts
