import { NgIf } from '@angular/common';
import { Component, AfterViewInit } from '@angular/core';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

@Component({
  selector: 'app-commission-component',
  standalone: true,
  imports: [NgIf],
  templateUrl: './commission-component.component.html',
  styleUrl: './commission-component.component.css'
})
export class CommissionComponentComponent implements AfterViewInit {

  // états des popups
  showConfirmPopup = false;
  showSuccessPopup = false;

  // données simulées
  selectedMerchant = 'Fashion';
  selectedAmount = '42 500 FCFA';

  // ouvrir popup
  openConfirmPopup(merchant: string, amount: string) {
    this.selectedMerchant = merchant;
    this.selectedAmount = amount;
    this.showConfirmPopup = true;
  }

  // fermer popup
  closeConfirmPopup() {
    this.showConfirmPopup = false;
  }

  // confirmer paiement
  confirmPayment() {
    this.showConfirmPopup = false;
    this.showSuccessPopup = true;

    setTimeout(() => {
      this.showSuccessPopup = false;
    }, 2000);
  }










  ngAfterViewInit(): void {
    Chart.defaults.font.family = getComputedStyle(document.body).fontFamily;
    this.createLineChart();
    this.createPieChart();
  }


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
          borderColor: '#3B82F6',
          backgroundColor: 'transparent',
          pointRadius: 4,
          pointBackgroundColor: 'white',
          pointBorderColor: '#2563EB',
          pointBorderWidth: 2,
          borderWidth: 2,
          tension: 0.3
        },
        {
          label: 'Commissions',
          data: [90000, 95000, 120000, 110000, 130000, 150000],
          borderColor: '#008D36',
          backgroundColor: 'transparent',
          pointRadius: 4,
          pointBackgroundColor: 'white',
          pointBorderColor: '#008D36',
          pointBorderWidth: 2,
          borderWidth: 2,
          tension: 0.3
        },
        {
          label: 'Versements',
          data: [780000, 820000, 930000, 890000, 1030000, 1120000],
          borderColor: '#F97316',
          backgroundColor: 'transparent',
          pointRadius: 4,
          pointBackgroundColor: 'white',
          pointBorderColor: '#F97316',
          pointBorderWidth: 2,
          borderWidth: 2,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false // Désactiver la légende de Chart.js
        },
        tooltip: {
          enabled: true
        }
      },
      scales: {
        y: {
          min: 0,
          max: 1400000,
          ticks: {
            stepSize: 350000,
            color: '#666666',
            callback: (value) => (value as number).toLocaleString('fr-FR')
          },
          border: {
            display: true,
            color: '#E5E7EB'
          },
          grid: {
            color: '#E5E7EB',
            drawTicks: false
          }
        },
        x: {
          ticks: {
            color: '#666666'
          },
          border: {
            display: true,
            color: '#E5E7EB'
          },
          grid: {
            display: true,
            color: '#E5E7EB',
            drawOnChartArea: true
          }
        }
      }
    }
  });
}

createPieChart() {
  const ctx = document.getElementById('pieChart') as HTMLCanvasElement;

  new Chart(ctx, {
    type: 'pie',
    data: {
      labels: ['Payé', 'En attente'],
      datasets: [
        {
          data: [2, 3],
          backgroundColor: ['#008D36', '#E94E1B'],
          borderWidth: 0
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      layout: {
        padding: {
          left: 10,
          right: 50,
          top: 30,
          bottom: 30
        }
      },
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          enabled: true
        }
      }
    },
    plugins: [{
      id: 'customLabels',
      afterDatasetsDraw(chart: any) {
        const { ctx, data } = chart;
        const meta = chart.getDatasetMeta(0);

        ctx.save();
        ctx.font = '13px ' + Chart.defaults.font.family;

        data.datasets[0].data.forEach((value: number, index: number) => {
          const arc = meta.data[index];
          const label = data.labels[index];
          const color = data.datasets[0].backgroundColor[index];

          // Calculer l'angle du milieu de la portion
          const angle = (arc.startAngle + arc.endAngle) / 3;

          // Position du label à l'extérieur du cercle
          const radius = arc.outerRadius + 25;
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
