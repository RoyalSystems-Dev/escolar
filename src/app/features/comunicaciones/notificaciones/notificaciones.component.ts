import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LayoutService } from '../../../core/layout/services/layout.service';

@Component({
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="space-y-5">
      <h2 class="text-xl font-bold text-gray-800">Notificaciones</h2>
      <p class="text-sm text-gray-500">Cada aviso abre el módulo donde se atiende.</p>
      <div class="card divide-y divide-gray-100">
        @for (n of avisos; track n.route) {
          <a [routerLink]="n.route" class="flex items-center gap-3 px-4 py-3 hover:bg-gray-50">
            <span class="icon text-indigo-600">{{ n.icon }}</span>
            <div>
              <p class="text-sm font-medium text-gray-800">{{ n.title }}</p>
              <p class="text-xs text-gray-400">{{ n.detalle }}</p>
            </div>
          </a>
        }
      </div>
    </div>
  `,
})
export class NotificacionesComponent implements OnInit {
  private readonly layout = inject(LayoutService);
  readonly avisos = [
    { title: 'Pagos', detalle: 'Revisar pagos registrados', icon: 'payments', route: '/tesoreria/pagos' },
    { title: 'Matrícula', detalle: 'Solicitudes y alumnos matriculados', icon: 'assignment', route: '/matricula/matriculados' },
    { title: 'Asistencia', detalle: 'Registro de inasistencias', icon: 'fact_check', route: '/asistencia/registro' },
    { title: 'Comunicados', detalle: 'Avisos enviados a las familias', icon: 'campaign', route: '/comunicaciones/comunicados' },
  ];
  ngOnInit(): void { this.layout.setTitle('Notificaciones'); }
}
