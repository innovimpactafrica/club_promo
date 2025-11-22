import { Component, AfterViewInit } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-tableau-de-bord-component',
  standalone: true,
  imports: [],
  templateUrl: './tableau-de-bord-component.component.html',
  styleUrl: './tableau-de-bord-component.component.css'
})
export class TableauDeBordComponentComponent implements AfterViewInit {

  ngAfterViewInit(): void {
    this.createLineChart();
     this.createPieChart();
     this.createBarChart();
  }

  // 📌 GRAPH 1 — Évolution des revenus
createLineChart() {
  const ctx = document.getElementById('lineChart') as HTMLCanvasElement;

  new Chart(ctx, {
    type: 'line',

    data: {
      labels: ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin'],
      datasets: [
        {
          label: 'Revenus',
          data: [850000, 920000, 1050000, 980000, 1150000, 1300000],
          borderColor: '#10B981',
          backgroundColor: '#008D36',
          pointRadius: 4,
          pointBackgroundColor: 'white',
          pointBorderColor: '#10B981',
          borderWidth: 2,
          tension: 0.3
        },
        {
          label: 'Commissions',
          data: [90000, 95000, 120000, 110000, 130000, 150000],
          borderColor: '#3B82F6',
          backgroundColor: '#2563EB',
          pointRadius: 4,
          pointBackgroundColor: 'white',
          pointBorderColor: '#3B82F6',
          borderWidth: 2,
          tension: 0.3
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false }
      },

      scales: {
        y: {
          min: 0,
          max: 1400000,
          ticks: {
            stepSize: 350000,
            color: '#666666',
            font: {
              family: 'Geist',
              size: 13,
            },
            callback: (value) => value.toLocaleString()
          },
          border: { color: '', width: 1 },
          grid: {
            color: '#D1D5DB',
            lineWidth: 1,
            drawTicks: true,
            tickLength: 4
          }
        },

        x: {
          ticks: {
            color: '#666666',
            font: {
              family: 'Geist',
              size: 12,
            }
          },
          border: { color: '#000', width: 1 },
          grid: {
            color: '#D1D5DB',
            lineWidth: 1,
            drawTicks: false
          }
        }
      }
    }
  });
}

createBarChart() {
  const ctx = document.getElementById('barChart') as HTMLCanvasElement;

  new Chart(ctx, {
    type: 'bar',

    data: {
      labels: ['Restaurant', 'Beauté', 'Sport', 'Alimentaire', 'Autres'],
      datasets: [
        {
          label: 'Campagnes',
          data: [26, 18, 12, 15, 8],
          backgroundColor: '#008D36',
          borderSkipped: false
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      scales: {
        x: {
          ticks: {
            color: '#4B5563',
            font: {
              family: 'Geist, sans-serif',
              size: 13
            }
          },
          grid: {
            display: false
          },
          border: {
            color: '#000',
            width: 1
          }
        },

        y: {
          min: 0,
          max: 28,
          ticks: {
            stepSize: 7,
            color: '#4B5563',
            font: {
              family: 'Geist, sans-serif',
              size: 12
            }
          },
          grid: {
            color: '#D1D5DB',
            lineWidth: 1,
            tickBorderDash: [4, 4],
            drawTicks: true,
            tickLength: 4
          },
          border: {
            color: '#000',
            width: 1
          }
        }
      },

      plugins: {
        legend: { display: false }
      }
    }
  });
}


createPieChart() {
  const ctx = document.getElementById('pieChart') as HTMLCanvasElement;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Validées', 'Bloquées', 'En attente'],
      datasets: [
        {
          data: [45, 8, 12],
          backgroundColor: ['#008D36', '#EF4444', '#EAB308'],
          borderColor: '#ffffff',
          borderWidth: 2
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      rotation: -Math.PI / 2,
      layout: {
        padding: {
          left: 60,
          right: 60,
          top: 40,
          bottom: 40
        }
      },
      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    },
    plugins: [{
      id: 'customLabels',
      afterDatasetsDraw(chart: any) {
        const { ctx, data } = chart;
        const meta = chart.getDatasetMeta(0);

        ctx.save();
        ctx.font = '14px ' + Chart.defaults.font.family;

        data.datasets[0].data.forEach((value: number, index: number) => {
          const arc = meta.data[index];
          const label = data.labels[index];
          const color = data.datasets[0].backgroundColor[index];

          // Calculer l'angle du milieu de la portion
          const angle = (arc.startAngle + arc.endAngle) / 2;

          // Position du label à l'extérieur du cercle
          const radius = arc.outerRadius + 30;
          const x = arc.x + Math.cos(angle) * radius;
          const y = arc.y + Math.sin(angle) * radius;

          // Alignement du texte selon la position
          ctx.textAlign = x > arc.x ? 'left' : 'right';
          ctx.textBaseline = 'middle';

          // Afficher le label avec la couleur correspondante
          ctx.fillStyle = color;
          ctx.fillText(`${label}: ${value}`, x, y);
        });

        ctx.restore();
      }
    }]
  });
}

}
