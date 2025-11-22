import { NgIf } from '@angular/common';
import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { Chart, registerables } from 'chart.js';
import { FormsModule } from '@angular/forms';

Chart.register(...registerables);
@Component({
  selector: 'app-campagne-component',
  standalone: true,
  imports: [RouterModule,NgIf,FormsModule],
  templateUrl: './campagne-component.component.html',
  styleUrl: './campagne-component.component.css'
})
export class CampagneComponentComponent {
// Etats des popups
showValiderPopup = false;
showRejeterPopup = false;
showSuccessValider = false;
showSuccessRejeter = false;

// Données
motifRejet = '';
selectedCampagne = 'Réduction restaurant 20%';

// Ouvrir popup valider
openValider() {
  this.showValiderPopup = true;
}

// Fermer popup valider
closeValider() {
  this.showValiderPopup = false;
}

// Confirmer validation
confirmValider() {
  this.showValiderPopup = false;
  this.showSuccessValider = true;

  // Auto close success après 2s
  setTimeout(() => {
    this.showSuccessValider = false;
  }, 2000);
}

// Ouvrir popup rejeter
openRejeter() {
  this.showRejeterPopup = true;
}

// Fermer popup rejeter
closeRejeter() {
  this.showRejeterPopup = false;
}

// Confirmer rejet
confirmRejet() {
  if (!this.motifRejet.trim()) {
    alert('Veuillez saisir un motif');
    return;
  }

  this.showRejeterPopup = false;
  this.showSuccessRejeter = true;

  // Reset
  this.motifRejet = '';

  setTimeout(() => {
    this.showSuccessRejeter = false;
  }, 2000);
}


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
      labels: ['En attente', 'Validées', 'Bloquées'],
      datasets: [
        {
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
