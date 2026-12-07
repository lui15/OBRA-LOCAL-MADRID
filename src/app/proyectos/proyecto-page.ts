import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { Migas } from '../compartido/migas';
import { SITE_URL } from '../datos/contacto';
import { PROYECTOS } from '../datos/proyectos';
import { buscarFicha, nodoMigas, nodoNegocio, nodoPagina, urlDePagina } from '../landing/fichas';
import { SeoService } from '../seo.service';

/** Plantilla de una obra: antes y después, barrio, m², plazo, trabajos, precio y servicio. */
@Component({
  selector: 'app-proyecto',
  standalone: true,
  imports: [Migas, RouterLink],
  template: `
    @if (proyecto; as p) {
      <section class="pr-hero">
        <div class="container pr-hero-card">
          <app-migas [migas]="migas" />
          <h1>{{ p.titulo }}</h1>
          <dl class="ficha">
            <div><dt>Barrio</dt><dd>{{ p.barrio }}</dd></div>
            <div><dt>Superficie</dt><dd>{{ p.m2 }}</dd></div>
            <div><dt>Plazo</dt><dd>{{ p.plazo }}</dd></div>
            <div><dt>Precio</dt><dd>{{ p.rangoPrecio }}</dd></div>
          </dl>
        </div>
      </section>

      <div class="container pagina">
        @if (!p.publicado) {
          <p class="aviso">BORRADOR: obra de ejemplo sin datos reales. No se publica.</p>
        }
        @for (f of p.fotos; track f.despues) {
          <div class="antes-despues">
            <figure><img [src]="f.antes" [alt]="'Antes: ' + f.alt" width="800" height="600" /><figcaption>Antes</figcaption></figure>
            <figure><img [src]="f.despues" [alt]="'Después: ' + f.alt" width="800" height="600" /><figcaption>Después</figcaption></figure>
          </div>
        }
        <h2>Qué hicimos</h2>
        <p>{{ p.descripcion }}</p>
        <ul>
          @for (t of p.trabajos; track t) {
            <li>{{ t }}</li>
          }
        </ul>
        <p>
          Servicio relacionado:
          <a [routerLink]="servicioUrl">{{ servicioEtiqueta }}</a>
        </p>
      </div>
    }
  `,
  styleUrl: './proyectos.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProyectoPage {
  readonly proyecto = PROYECTOS.find((p) => p.slug === inject(ActivatedRoute).snapshot.paramMap.get('slug'));
  private readonly servicioFicha = this.proyecto ? buscarFicha(this.proyecto.servicioPath) : undefined;
  readonly servicioUrl = this.servicioFicha ? urlDePagina(this.servicioFicha) : '/';
  readonly servicioEtiqueta = this.servicioFicha?.etiqueta ?? '';
  readonly migas = [
    { etiqueta: 'Inicio', url: '/' },
    { etiqueta: 'Proyectos', url: '/proyectos/' },
    { etiqueta: this.proyecto?.titulo ?? '', url: `/proyectos/${this.proyecto?.slug}/` },
  ];

  constructor() {
    const p = this.proyecto;
    const path = `/proyectos/${p?.slug}/`;
    const url = SITE_URL + path;
    inject(SeoService).update({
      title: `${p?.titulo ?? 'Proyecto'} | ObraLocal Madrid`,
      description: p?.descripcion ?? '',
      path,
      noindex: !p?.publicado,
      jsonLd: p
        ? {
            '@context': 'https://schema.org',
            '@graph': [
              nodoNegocio(),
              nodoPagina(url, p.titulo),
              nodoMigas(this.migas),
              ...p.fotos.flatMap((f) => [
                { '@type': 'ImageObject', contentUrl: SITE_URL + f.antes, caption: 'Antes: ' + f.alt },
                { '@type': 'ImageObject', contentUrl: SITE_URL + f.despues, caption: 'Después: ' + f.alt },
              ]),
            ],
          }
        : undefined,
    });
  }
}
