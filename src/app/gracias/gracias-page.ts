import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SeoService } from '../seo.service';

/** Lo que deja el formulario al enviarse (solo en esta pestaña, nunca en la URL). */
export const CLAVE_GRACIAS = 'obralocal-gracias';

export interface DatosGracias {
  nombre: string;
  contacto: string;
  lineas: [string, string][];
}

/** El formulario guarda aquí lo justo para enseñarlo en /gracias/. */
export function guardarGracias(datos: DatosGracias): void {
  try {
    sessionStorage.setItem(CLAVE_GRACIAS, JSON.stringify(datos));
  } catch {
    // Sin almacenamiento: la página de gracias sale con el texto general.
  }
}

/**
 * Página a la que llega el cliente después de enviar el formulario. Sirve para medir
 * conversiones en Google Ads y Meta («la URL contiene /gracias»). noindex y fuera del sitemap:
 * solo debe verla quien acaba de pedir presupuesto.
 */
@Component({
  selector: 'app-gracias-page',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="gr">
      <span class="gr-icono" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M5 12.5 10 17l9-10" /></svg>
      </span>
      <h1>
        @if (datos()?.nombre; as n) {
          ¡Gracias, {{ n }}!
        } @else {
          ¡Gracias!
        }
      </h1>
      <p class="gr-lead">
        Hemos recibido tu solicitud.
        @if (datos()?.contacto; as c) {
          Te contactaremos por <strong>{{ c }}</strong> para preparar tu presupuesto.
        } @else {
          Te contactaremos para preparar tu presupuesto.
        }
      </p>

      @if (datos()?.lineas?.length) {
        <dl class="gr-resumen">
          @for (l of datos()!.lineas; track l[0]) {
            <div>
              <dt>{{ l[0] }}</dt>
              <dd>{{ l[1] }}</dd>
            </div>
          }
        </dl>
      }

      <a class="gr-boton" routerLink="/">Volver al inicio</a>

      <aside class="gr-cruzada" aria-label="Otros servicios de confianza">
        <p>
          ¿Te mudas?
          <a href="https://mudanzas360.es" target="_blank" rel="noopener">Mudanzas360</a>
        </p>
        <p>
          ¿Tienes muebles por montar?
          <a href="https://armamuebles.es" target="_blank" rel="noopener">ArmaMuebles</a>
        </p>
      </aside>
    </section>
  `,
  styles: `
    :host {
      display: block;
      background: var(--surface);
    }
    .gr {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 14px;
      max-width: 560px;
      min-height: 70vh;
      margin: 0 auto;
      padding: 56px 20px 64px;
      color: var(--text);
      text-align: center;
    }
    .gr-icono {
      display: grid;
      place-items: center;
      width: 72px;
      height: 72px;
      border-radius: 50%;
      background: #fff1e6;
    }
    .gr-icono svg {
      width: 36px;
      height: 36px;
      fill: none;
      stroke: #b84800;
      stroke-width: 2.6;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    h1 {
      margin: 0;
      font-size: clamp(1.7rem, 6vw, 2.2rem);
      line-height: 1.15;
    }
    .gr-lead {
      margin: 0;
      max-width: 460px;
      font-size: 1.08rem;
      line-height: 1.6;
    }
    .gr-resumen {
      display: grid;
      gap: 8px;
      width: 100%;
      margin: 8px 0 0;
      padding: 16px 18px;
      border: 1px solid var(--line);
      border-radius: 16px;
      background: #fff;
      text-align: left;
      font-size: 0.95rem;
    }
    .gr-resumen div {
      display: grid;
      grid-template-columns: 7.5rem 1fr;
      gap: 10px;
    }
    .gr-resumen dt {
      color: var(--muted);
    }
    .gr-resumen dd {
      margin: 0;
      font-weight: 600;
      overflow-wrap: anywhere;
    }
    .gr-boton {
      margin-top: 10px;
      padding: 14px 28px;
      border-radius: 999px;
      background: #b84800;
      color: #fff;
      font-weight: 700;
      text-decoration: none;
    }
    .gr-cruzada {
      display: grid;
      gap: 4px;
      margin-top: 18px;
      color: var(--muted);
      font-size: 0.95rem;
    }
    .gr-cruzada p {
      margin: 0;
    }
    .gr-cruzada a {
      color: #b84800;
      font-weight: 700;
    }
    .gr-boton:focus-visible,
    .gr-cruzada a:focus-visible {
      outline: 3px solid #b84800;
      outline-offset: 3px;
    }
  `,
})
export class GraciasPage {
  readonly datos = signal<DatosGracias | null>(null);

  constructor() {
    inject(SeoService).update({
      title: 'Solicitud recibida | ObraLocal Madrid',
      description: 'Hemos recibido tu solicitud de presupuesto. Te contactaremos muy pronto.',
      path: '/gracias',
      noindex: true,
    });

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      try {
        const d = JSON.parse(sessionStorage.getItem(CLAVE_GRACIAS) ?? 'null') as DatosGracias | null;
        if (d && typeof d.nombre === 'string') {
          this.datos.set({
            nombre: d.nombre.slice(0, 60),
            contacto: typeof d.contacto === 'string' ? d.contacto.slice(0, 60) : '',
            lineas: Array.isArray(d.lineas) ? d.lineas.slice(0, 12) : [],
          });
        }
      } catch {
        // Dato dañado: texto general.
      }
    }
  }
}
