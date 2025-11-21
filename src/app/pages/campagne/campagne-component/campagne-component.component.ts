import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);
@Component({
  selector: 'app-campagne-component',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './campagne-component.component.html',
  styleUrl: './campagne-component.component.css'
})
export class CampagneComponentComponent {

ngAfterViewInit(): void {
  this.createBarChart();
    this.createPieChart();
}


createBarChart() {
  const ctx = document.getElementById('barChart') as HTMLCanvasElement;

  new Chart(ctx, {
    type: 'bar',

    data: {
      labels: ['Restaurant', 'Beauté', 'Sport', 'Alimentaire'],
      datasets: [
        {
          label: 'Campagnes',
          data: [1, 2, 1, 1],   // ✔ nouvelles données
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
          grid: { display: false },
          border: { display: false }
        },

        y: {
          min: 0,
          max: 2,
          ticks: {
            stepSize: 0.5,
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
          border: { display: false }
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
      labels: [],   // ❗ tu vas ajouter tes labels dans le HTML donc je laisse vide
      datasets: [
        {
          // 🔥 Nouveau DATA EXACT
          data: [3, 1, 1],
          backgroundColor: [
            '#EAB308', // En attente (jaune)
            '#008D36', // Validées (vert)
            '#EF4444'  // Bloquées (rouge)
          ],
          borderColor: '#ffffff',
          borderWidth: 2
        }
      ]
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,

      // 🔥 Toujours pour commencer en haut du cercle
      rotation: -Math.PI / 2,

      plugins: {
        legend: { display: false },
        tooltip: { enabled: false }
      }
    }
  });
}

}
