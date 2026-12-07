import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { SeoService } from '../seo.service';

@Component({
  selector: 'app-not-found',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="nf">
      <p class="nf-code">404</p>
      <h1>No encontramos esta página</h1>
      <p>
        La dirección que buscas no existe o ha cambiado. Puedes volver al inicio y pedir tu
        presupuesto de reforma.
      </p>
      <a routerLink="/">Volver al inicio</a>
    </div>
  `,
  styles: `
    .nf {
      min-height: 60vh;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 12px;
      padding: 40px 24px;
      text-align: center;
      color: var(--text-primary);
      background: var(--bg-canvas);
    }
    .nf-code {
      margin: 0;
      font-family: var(--font-serif);
      font-size: 4.5rem;
      font-weight: 500;
      color: var(--accent-bronze);
      line-height: 1;
    }
    h1 {
      margin: 0;
      font-family: var(--font-serif);
      font-size: 2rem;
      font-weight: 500;
    }
    p {
      margin: 0;
      max-width: 460px;
      line-height: 1.65;
      color: var(--text-secondary);
    }
    a {
      margin-top: 12px;
      padding: 12px 26px;
      border-radius: 999px;
      background: var(--bg-dark);
      color: var(--text-on-dark);
      font-weight: 600;
      text-decoration: none;
      transition: background 0.2s ease;
    }
    a:hover {
      background: var(--accent-bronze);
    }
  `,
})
export class NotFoundPage {
  constructor() {
    inject(SeoService).update({
      title: 'Página no encontrada | ObraLocal Madrid',
      description: 'La página que buscas no existe. Vuelve al inicio de ObraLocal Madrid.',
      path: '/',
      noindex: true,
    });
  }
}
