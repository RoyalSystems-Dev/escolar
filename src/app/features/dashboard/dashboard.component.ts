import { Component, computed, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgClass } from '@angular/common';
import { LayoutService } from '../../core/layout/services/layout.service';
import { AuthService } from '../../core/auth/services/auth.service';
import { DashboardService } from './dashboard.service';
import { markTenantReloadReady, setupTenantReload } from '../../core/tenant/tenant-reload.util';

interface StatCard {
  label: string;
  value: string | number;
  subtext: string;
  icon: string;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, NgClass],
  template: `
    <div class="space-y-6">

      <!-- Bienvenida -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl font-bold text-gray-800">¡Buenos días, {{ primerNombre() }}! 👋</h1>
          <p class="text-gray-500 text-sm mt-1">Aquí tienes un resumen de hoy — {{ today() }}</p>
        </div>
        <div class="flex gap-2">
          <button type="button" class="btn btn-secondary btn-sm" (click)="cargar()" [disabled]="svc.loading()">
            <span class="icon icon-sm">refresh</span> Actualizar
          </button>
          <button class="btn btn-primary" color="primary" routerLink="/matricula/nueva" class="text-sm">
            <span class="icon mr-1 text-base">person_add</span> Nueva Matrícula
          </button>
        </div>
      </div>

      @if (svc.loading() && !statsCards().length) {
        <div class="card p-12 flex flex-col items-center text-gray-400">
          <span class="icon icon-xl animate-spin mb-3">progress_activity</span>
          <p class="text-sm">Cargando indicadores…</p>
        </div>
      } @else if (error()) {
        <div class="card p-6 border-red-100 bg-red-50 text-red-700 text-sm flex items-start gap-3">
          <span class="icon shrink-0">error</span>
          <div>
            <p class="font-medium">{{ error() }}</p>
            <p class="text-xs text-red-600/80 mt-2">
              Si acabas de actualizar el código, reinicia el backend: <code class="bg-red-100 px-1 rounded">npm run start:dev</code> en escolar-backend.
            </p>
          </div>
        </div>
      }

      <!-- Tarjetas estadísticas -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        @for (card of statsCards(); track card.label) {
          <div class="card p-5 flex items-start gap-4 hover:shadow-md transition-shadow">
            <div class="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" [ngClass]="card.color">
              <span class="icon text-white text-xl">{{ card.icon }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <div class="text-2xl font-bold text-gray-800">{{ card.value }}</div>
              <div class="text-sm text-gray-500 truncate">{{ card.label }}</div>
              <div class="flex items-center gap-1 mt-1">
                <span class="text-xs text-gray-400">{{ card.subtext }}</span>
              </div>
            </div>
          </div>
        }
      </div>

      <!-- Segunda fila: Gráficos + Actividad -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Rendimiento académico por grado -->
        <div class="card p-6 lg:col-span-2">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-semibold text-gray-800">Rendimiento académico</h3>
            <a routerLink="/evaluacion/notas" class="text-xs text-indigo-600 hover:underline">Ver registro</a>
          </div>
          <p class="text-sm text-gray-500">
            El rendimiento por grado se consulta en Evaluación, con las notas del año
            {{ svc.stats()?.anioEscolar ?? 'en curso' }}.
          </p>
        </div>

        <!-- Asistencia hoy -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-semibold text-gray-800">Asistencia Hoy</h3>
            <a routerLink="/reportes/asistencia" class="text-xs text-indigo-600 hover:underline">Ver reporte</a>
          </div>

          <!-- Donut visual simple -->
          <div class="flex flex-col items-center mb-5">
            <div class="relative w-32 h-32">
              <svg viewBox="0 0 36 36" class="w-full h-full -rotate-90">
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e5e7eb" stroke-width="3"/>
                <circle cx="18" cy="18" r="15.9" fill="none" stroke="#4ade80" stroke-width="3"
                  [attr.stroke-dasharray]="asistenciaPct() + ', 100'" stroke-linecap="round"/>
              </svg>
              <div class="absolute inset-0 flex flex-col items-center justify-center">
                <span class="text-2xl font-bold text-gray-800">{{ asistenciaPct() }}%</span>
                <span class="text-xs text-gray-500">asistencia</span>
              </div>
            </div>
          </div>

          <p class="text-sm text-gray-500 text-center">
            @if (svc.stats()?.totalRegistrosAsistencia) {
              {{ svc.stats()!.totalRegistrosAsistencia }} registros en {{ svc.stats()!.anioEscolar }}
            } @else {
              Sin registros de asistencia en el año en curso
            }
          </p>
        </div>
      </div>

      <!-- Tercera fila -->
      <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">

        <!-- Morosidad financiera -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-semibold text-gray-800">Estado Financiero</h3>
            <a routerLink="/reportes/tesoreria" class="text-xs text-indigo-600 hover:underline">Detalle</a>
          </div>
          <div class="space-y-3">
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-600">Pagos pendientes</span>
              <span class="font-semibold text-red-600">
                S/ {{ (svc.stats()?.pagosPendientes ?? 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}
              </span>
            </div>
            <div class="flex items-center justify-between text-sm">
              <span class="text-gray-600">Familias con deuda</span>
              <span class="font-semibold text-gray-800">{{ svc.stats()?.familiasConDeuda ?? 0 }}</span>
            </div>
          </div>
        </div>

        <!-- Vacantes por grado -->
        <div class="card p-6">
          <div class="flex items-center justify-between mb-5">
            <h3 class="font-semibold text-gray-800">Vacantes Disponibles</h3>
            <a routerLink="/matricula/vacantes" class="text-xs text-indigo-600 hover:underline">Gestionar</a>
          </div>
          @if (svc.loading() && !vacantesDisponibles().length) {
            <p class="text-sm text-gray-400 py-6 text-center">Cargando vacantes…</p>
          } @else if (!vacantesDisponibles().length) {
            <p class="text-sm text-gray-400 py-6 text-center">No hay vacantes disponibles en este momento.</p>
          } @else {
            <div class="space-y-2 max-h-64 overflow-y-auto pr-1">
              @for (v of vacantesDisponibles(); track v.id) {
                <div class="flex items-center justify-between py-2 border-b border-gray-50 last:border-b-0">
                  <div class="min-w-0">
                    <div class="text-sm font-medium text-gray-700 truncate">{{ v.label }}</div>
                    <div class="text-xs text-gray-400">{{ v.matriculados }}/{{ v.capacidad }} ocupadas</div>
                  </div>
                  <div class="flex items-center gap-2 shrink-0 ml-3">
                    <span class="text-sm font-bold"
                      [ngClass]="v.disponibles > 5 ? 'text-green-600' : v.disponibles > 0 ? 'text-yellow-600' : 'text-red-600'">
                      {{ v.disponibles }} libres
                    </span>
                  </div>
                </div>
              }
            </div>
            <p class="text-[11px] text-gray-400 mt-3">{{ vacantesDisponibles().length }} sección(es) con cupo · A.E. {{ svc.stats()?.anioEscolar }}</p>
          }
        </div>

        <!-- Actividad reciente -->
        <div class="card p-6">
          <h3 class="font-semibold text-gray-800 mb-5">Actividad reciente</h3>
          <p class="text-sm text-gray-500">
            Los movimientos de matrícula, pagos y asistencia se consultan en cada módulo.
            Este panel ya no muestra ejemplos fijos.
          </p>
        </div>
      </div>

      <!-- Accesos rápidos -->
      <div class="card p-6">
        <h3 class="font-semibold text-gray-800 mb-4">Accesos Rápidos</h3>
        <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          @for (acc of accesosRapidos; track acc.label) {
            <a
              [routerLink]="acc.route"
              class="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-indigo-50 border border-transparent hover:border-indigo-100 transition-all cursor-pointer group"
            >
              <div class="w-10 h-10 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform" [ngClass]="acc.color">
                <span class="icon text-white text-lg">{{ acc.icon }}</span>
              </div>
              <span class="text-xs text-gray-600 text-center leading-tight">{{ acc.label }}</span>
            </a>
          }
        </div>
      </div>

    </div>
  `
})
export class DashboardComponent implements OnInit {
  private readonly layout = inject(LayoutService);
  readonly auth = inject(AuthService);
  readonly svc = inject(DashboardService);
  private readonly _tenantReloadReady = setupTenantReload(() => this.cargar());

  readonly error = signal('');

  readonly vacantesDisponibles = computed(() => this.svc.stats()?.vacantesDisponibles ?? []);
  readonly asistenciaPct = computed(() => this.svc.stats()?.asistenciaPromedio ?? 0);

  readonly statsCards = computed((): StatCard[] => {
    const s = this.svc.stats();
    if (!s) return [];
    return [
      {
        label: 'Estudiantes Matriculados',
        value: s.estudiantesMatriculados.toLocaleString('es-PE'),
        subtext: `A.E. ${s.anioEscolar}`,
        icon: 'school',
        color: 'bg-indigo-500',
      },
      {
        label: 'Docentes Activos',
        value: s.docentesActivos.toLocaleString('es-PE'),
        subtext: 'en planta',
        icon: 'co_present',
        color: 'bg-blue-500',
      },
      {
        label: 'Asistencia Promedio',
        value: `${s.asistenciaPromedio}%`,
        subtext: s.totalRegistrosAsistencia
          ? `${s.totalRegistrosAsistencia} registros en ${s.anioEscolar}`
          : `sin registros en ${s.anioEscolar}`,
        icon: 'fact_check',
        color: 'bg-green-500',
      },
      {
        label: 'Pagos Pendientes',
        value: `S/ ${s.pagosPendientes.toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
        subtext: s.familiasConDeuda === 1
          ? '1 familia con deuda'
          : `${s.familiasConDeuda} familias con deuda`,
        icon: 'money_off',
        color: 'bg-red-500',
      },
    ];
  });

  ngOnInit(): void {
    this.layout.setTitle('Dashboard');
    this.cargar();
    markTenantReloadReady(this._tenantReloadReady);
  }

  cargar(): void {
    this.error.set('');
    this.svc.loadStats().subscribe({
      error: err => {
        this.error.set(
          err instanceof Error ? err.message : 'No se pudieron cargar los indicadores del dashboard.',
        );
      },
    });
  }

  primerNombre(): string {
    return this.auth.currentUser()?.nombre?.split(' ')[0] ?? 'Usuario';
  }

  today(): string {
    return new Intl.DateTimeFormat('es-PE', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }).format(new Date());
  }

  accesosRapidos = [
    { label: 'Matrícula',       route: '/matricula/nueva',         icon: 'person_add',       color: 'bg-indigo-500'  },
    { label: 'Asistencia',      route: '/asistencia/registro',     icon: 'fact_check',       color: 'bg-blue-500'    },
    { label: 'Notas',           route: '/evaluacion/notas',        icon: 'grading',          color: 'bg-green-500'   },
    { label: 'Pagos',           route: '/tesoreria/pagos',         icon: 'payment',          color: 'bg-yellow-500'  },
    { label: 'Comunicados',     route: '/comunicaciones/comunicados',icon: 'campaign',       color: 'bg-orange-500'  },
    { label: 'Horarios',        route: '/academico/horarios',      icon: 'schedule',         color: 'bg-purple-500'  },
    { label: 'Expedientes',     route: '/estudiantes/expedientes', icon: 'folder_open',      color: 'bg-pink-500'    },
    { label: 'Biblioteca',      route: '/biblioteca/catalogo',     icon: 'local_library',    color: 'bg-teal-500'    },
  ];
}




