import { isPlatformBrowser } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  OnDestroy,
  PLATFORM_ID,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';

import { RevealDirective } from '../compartido/animaciones';
import { BloqueOpiniones } from '../compartido/bloque-opiniones';
import { FaqAcordeon } from '../compartido/faq-acordeon';
import { Icono } from '../compartido/icono';
import { Revision } from '../compartido/revision';
import { TarjetaPagina } from '../compartido/tarjeta-pagina';
import { PREGUNTAS_PORTADA, SERVICIOS } from '../datos/catalogo-servicios';
import { enlaceWhatsApp } from '../datos/contacto';
import { srcsetDe } from '../datos/imagenes';
import { OPINIONES, opinionesDe } from '../datos/opiniones';
import { MAS_PEDIDOS, cifra } from '../datos/precios';
import { fechaDe } from '../datos/revision';
import { FICHAS_PUBLICADAS, urlDePagina } from '../landing/fichas';
import { crearJsonLd } from '../landing/json-ld';
import { PaginaSeo } from '../landing/pagina-seo';
import { ContextoPagina } from '../layout/contexto-pagina.service';
import { NavegacionService } from '../layout/navegacion.service';
import { PresupuestoService } from '../presupuesto/presupuesto.service';
import { SeoService } from '../seo.service';

export interface HeroReformaItem {
  id: string;
  tag: string;
  title: string;
  desc: string;
  src: string;
  alt: string;
  ruta: string;
}

export interface TourScene {
  src: string;
  eyebrow: string;
  title: string;
  desc: string;
}

const HERO_REFORMAS: HeroReformaItem[] = [
  {
    id: 'integral',
    tag: 'Reforma integral',
    title: 'Reforma Integral',
    desc: 'Vivienda completa llave en mano',
    src: '/images/hero-reforma-hd.webp',
    alt: 'Reforma Integral en Madrid: vivienda completa llave en mano',
    ruta: '/reformas-integrales-madrid/',
  },
  {
    id: 'cocina-abierta',
    tag: 'Cocina',
    title: 'Cocina Abierta',
    desc: 'Distribución, mobiliario e isla',
    src: '/images/cocina-abierta.webp',
    alt: 'Cocina Abierta en Madrid: distribución, mobiliario e isla',
    ruta: '/reforma-cocinas-madrid/',
  },
  {
    id: 'bano-moderno',
    tag: 'Baño',
    title: 'Baño Moderno',
    desc: 'Plato de ducha y revestimientos',
    src: '/images/bano-moderno.webp',
    alt: 'Baño Moderno en Madrid: plato de ducha y revestimientos',
    ruta: '/reforma-banos-madrid/',
  },
  {
    id: 'pladur',
    tag: 'Interiorismo',
    title: 'Pladur e Iluminación',
    desc: 'Tabiquería, aislante y foseados',
    src: '/images/pladur.webp',
    alt: 'Pladur e Iluminación en Madrid: tabiquería, aislante y foseados',
    ruta: '/pladur-madrid/',
  },
  {
    id: 'piso-reformado',
    tag: 'Acabados',
    title: 'Piso Reformado',
    desc: 'Tarima, puertas y pintura lisa',
    src: '/images/piso-reformado.webp',
    alt: 'Piso Reformado en Madrid: tarima, puertas y pintura lisa',
    ruta: '/pintores-madrid/',
  },
  {
    id: 'cocina-medida',
    tag: 'Cocina',
    title: 'Cocina a Medida',
    desc: 'Acabados y encimera porcelánica',
    src: '/images/reforma-cocina.webp',
    alt: 'Cocina a Medida en Madrid: acabados y encimera porcelánica',
    ruta: '/reforma-cocinas-madrid/',
  },
  {
    id: 'bano-diseno',
    tag: 'Baño',
    title: 'Baño de Diseño',
    desc: 'Grifería empotrada y mampara',
    src: '/images/reforma-bano.webp',
    alt: 'Baño de Diseño en Madrid: grifería empotrada y mampara',
    ruta: '/reforma-banos-madrid/',
  },
];

const TOUR_SCENES: TourScene[] = [
  {
    src: '/images/hero-reforma-hd.webp',
    eyebrow: 'ESTANCIA 01 · REFORMA INTEGRAL',
    title: 'Salón con luz natural y carpintería integrada',
    desc: 'Distribución abierta, suelo continuo, pintura lisa y luminarias empotradas con un único interlocutor de obra.',
  },
  {
    src: '/images/cocina-abierta.webp',
    eyebrow: 'ESTANCIA 02 · COCINA ABIERTA',
    title: 'Cocina abierta con isla y encimera porcelánica',
    desc: 'Fontanería y electricidad renovadas, mobiliario a medida y acabados listos para entrar a vivir (desde 8.000 €).',
  },
  {
    src: '/images/reforma-bano.webp',
    eyebrow: 'ESTANCIA 03 · BAÑO MODERNO',
    title: 'Baño completo con plato de ducha a ras de suelo',
    desc: 'Impermeabilización completa, grifería empotrada y alicatado de gran formato en 2–3 semanas (desde 5.000 €).',
  },
  {
    src: '/images/pladur.webp',
    eyebrow: 'ESTANCIA 04 · PLADUR Y ACABADOS',
    title: 'Tabiquería de pladur, foseados y paredes lisas',
    desc: 'Eliminación de gotelé, aislamientos acústicos y pintura plástica de alta cubrición con oficios directos.',
  },
];

const M2_INTEGRAL: Record<'basica' | 'media' | 'alta', [number, number]> = {
  basica: [450, 650],
  media: [650, 850],
  alta: [850, 1200],
};

const SUELO_M2: Record<'basica' | 'media' | 'alta', [number, number]> = {
  basica: [25, 45],
  media: [30, 55],
  alta: [55, 95],
};

@Component({
  selector: 'app-inicio',
  standalone: true,
  imports: [
    BloqueOpiniones,
    RouterLink,
    RevealDirective,
    FaqAcordeon,
    TarjetaPagina,
    Icono,
    Revision,
  ],
  templateUrl: './inicio-page.html',
  styleUrl: './inicio-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InicioPage implements OnDestroy {
  private readonly esNavegador = isPlatformBrowser(inject(PLATFORM_ID));

  readonly opiniones = [...opinionesDe('/'), ...OPINIONES.filter((o) => !o.paginas.includes('/'))];
  readonly masPedidos = MAS_PEDIDOS;
  readonly cifra = cifra;
  readonly navegacion = inject(NavegacionService);
  readonly presupuesto = inject(PresupuestoService);

  readonly trabajos = FICHAS_PUBLICADAS.filter((p) => p.tipo === 'trabajo');
  readonly zonas = FICHAS_PUBLICADAS.filter((p) => p.tipo === 'zona');
  readonly srcsetHero = srcsetDe('/images/hero-reforma.webp');
  readonly servicios = SERVICIOS;
  readonly preguntas = PREGUNTAS_PORTADA;

  readonly pagina: PaginaSeo = inject(ActivatedRoute).snapshot.data['pagina'];
  readonly fecha = fechaDe('/');
  readonly seccion = this.pagina.secciones[0];
  readonly whatsapp = enlaceWhatsApp(this.pagina.whatsapp);
  readonly otrasPaginas = FICHAS_PUBLICADAS.filter(
    (p) => p.path !== '' && (p.tipo === 'hub' || p.tipo === 'herramienta' || p.tipo === 'servicio'),
  );

  // Hero carousel & 3D state
  readonly heroReformas = HERO_REFORMAS;
  readonly activeReformId = signal<string>('integral');
  readonly heroBgSrc = signal<string>('/images/hero-reforma-hd.webp');
  readonly heroBgAlt = signal<string>('Salón reformado con luz natural en Madrid por ObraLocal Madrid');
  readonly heroBgFading = signal<boolean>(false);

  // Hero 3D parallax transforms
  readonly heroCardTransform = signal<string>('');
  readonly heroBgTransform = signal<string>('');
  readonly heroCenterTransform = signal<string>('');
  readonly heroDockTransform = signal<string>('');

  // Tour 3D modal state
  readonly tourScenes = TOUR_SCENES;
  readonly tourOpen = signal<boolean>(false);
  readonly tourIdx = signal<number>(0);
  readonly tourPlaying = signal<boolean>(true);
  readonly tourProgress = signal<number>(0);
  readonly tourImgFading = signal<boolean>(false);
  readonly currentScene = computed(() => this.tourScenes[this.tourIdx()]);
  private tourTimer: ReturnType<typeof setInterval> | null = null;

  // Quick interactive calculator state
  readonly calcM2 = signal<number>(70);
  readonly calcScope = signal<'parcial' | 'integral'>('parcial');
  readonly calcQuality = signal<'basica' | 'media' | 'alta'>('media');
  readonly calcCocina = signal<boolean>(true);
  readonly calcBano = signal<boolean>(true);
  readonly calcPintura = signal<boolean>(true);
  readonly calcSuelos = signal<boolean>(false);

  readonly calcSummary = computed(() => {
    const m2 = this.calcM2();
    const scope = this.calcScope();
    const quality = this.calcQuality();
    let min = 0;
    let max = 0;
    let plazo = '2–3 semanas';
    const items: string[] = [];

    if (scope === 'integral') {
      const [rMin, rMax] = M2_INTEGRAL[quality];
      min = rMin * m2;
      max = rMax * m2;
      plazo = '8–12 semanas';
      items.push(`reforma integral (${m2} m², calidad ${quality})`);
    } else {
      if (this.calcCocina()) {
        min += 8000;
        max += 18000;
        plazo = '3–4 semanas';
        items.push('cocina');
      }
      if (this.calcBano()) {
        const bMin = quality === 'basica' ? 5000 : 5500;
        const bMax = quality === 'alta' ? 13000 : 10000;
        min += bMin;
        max += bMax;
        if (!this.calcCocina()) plazo = '2–3 semanas';
        items.push('1 baño');
      }
      if (this.calcPintura()) {
        min += (1400 / 80) * m2;
        max += (2600 / 80) * m2;
        if (!this.calcCocina() && !this.calcBano()) plazo = '3–5 días';
        items.push('pintura');
      }
      if (this.calcSuelos()) {
        const [sMin, sMax] = SUELO_M2[quality];
        min += sMin * m2;
        max += sMax * m2;
        if (!this.calcCocina() && !this.calcBano()) plazo = '1–2 semanas';
        items.push('suelos');
      }
    }

    if (min === 0) {
      return {
        range: 'Selecciona al menos una estancia',
        meta: 'Marca cocina, baño, pintura o suelos para ver tu rango orientativo.',
        whatsappHref: enlaceWhatsApp(
          'Hola, quiero pedir presupuesto para una reforma en Madrid.',
        ),
      };
    }

    const fmt = (n: number) =>
      String(Math.round(n / 100) * 100).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const rangeText = `${fmt(min)} – ${fmt(max)} €`;
    const metaText = `Plazo orientativo: ${plazo} · Incluye ${items.join(', ')}`;
    const waMsg = `Hola, he calculado en la web una estimación para Madrid (${m2} m², ${items.join(', ')}, gama ${quality}): ${rangeText}. ¿Podemos agendar una visita?`;

    return {
      range: rangeText,
      meta: metaText,
      whatsappHref: enlaceWhatsApp(waMsg),
    };
  });

  constructor() {
    inject(ContextoPagina).fijar('', this.pagina.whatsapp);

    inject(SeoService).update({
      title: this.pagina.title,
      description: this.pagina.description,
      path: urlDePagina(this.pagina),
      imagenPrincipal: this.pagina.imagen,
      imagenSizes: '(max-width: 720px) 100vw, 540px',
      jsonLd: crearJsonLd(this.pagina, [...this.pagina.faqs, ...this.preguntas]),
    });
  }

  ngOnDestroy(): void {
    this.stopTourLoop();
  }

  selectHeroReform(item: HeroReformaItem): void {
    this.activeReformId.set(item.id);
    if (this.heroBgSrc() === item.src) return;
    if (!this.esNavegador) {
      this.heroBgSrc.set(item.src);
      this.heroBgAlt.set(item.alt);
      return;
    }
    this.heroBgFading.set(true);
    setTimeout(() => {
      this.heroBgSrc.set(item.src);
      this.heroBgAlt.set(item.alt);
      this.heroBgFading.set(false);
    }, 170);
  }

  onHeroMouseMove(e: MouseEvent): void {
    if (!this.esNavegador || window.innerWidth < 900) return;
    const card = e.currentTarget as HTMLElement;
    const rect = card.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    const rotY = (nx * 4.4).toFixed(2);
    const rotX = (-ny * 4.4).toFixed(2);

    this.heroCardTransform.set(`rotateX(${rotX}deg) rotateY(${rotY}deg)`);
    this.heroBgTransform.set(`translate3d(${(-nx * 14).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`);
    this.heroCenterTransform.set(`translate3d(${(nx * 10).toFixed(1)}px, ${(ny * 8).toFixed(1)}px, 24px)`);
    this.heroDockTransform.set(`translate3d(${(nx * 14).toFixed(1)}px, ${(ny * 10).toFixed(1)}px, 36px)`);
  }

  resetHero3D(): void {
    this.heroCardTransform.set('');
    this.heroBgTransform.set('');
    this.heroCenterTransform.set('');
    this.heroDockTransform.set('');
  }

  onSpecMouseMove(e: MouseEvent): void {
    if (!this.esNavegador || window.innerWidth < 900) return;
    const card = e.currentTarget as HTMLElement;
    const glare = card.querySelector<HTMLElement>('.spec-card__glare');
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const nx = x / rect.width - 0.5;
    const ny = y / rect.height - 0.5;
    const rotY = (nx * 7).toFixed(2);
    const rotX = (-ny * 7).toFixed(2);

    card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
    if (glare) {
      const px = ((x / rect.width) * 100).toFixed(1);
      const py = ((y / rect.height) * 100).toFixed(1);
      glare.style.background = `radial-gradient(circle at ${px}% ${py}%, rgba(255, 255, 255, 0.22), transparent 58%)`;
    }
  }

  resetSpec3D(e: MouseEvent): void {
    const card = e.currentTarget as HTMLElement;
    card.style.transform = '';
  }

  openCinemaTour(): void {
    this.tourPlaying.set(true);
    this.goTourScene(0);
    this.tourOpen.set(true);
    if (this.esNavegador) {
      document.body.style.overflow = 'hidden';
      this.startTourLoop();
    }
  }

  closeCinemaTour(): void {
    this.tourOpen.set(false);
    this.stopTourLoop();
    if (this.esNavegador) {
      document.body.style.overflow = '';
    }
  }

  toggleTourPlay(): void {
    this.tourPlaying.update((v) => !v);
  }

  goTourScene(idx: number): void {
    const next = (idx + this.tourScenes.length) % this.tourScenes.length;
    if (this.esNavegador && this.tourOpen()) {
      this.tourImgFading.set(true);
      setTimeout(() => {
        this.tourIdx.set(next);
        this.tourImgFading.set(false);
      }, 170);
    } else {
      this.tourIdx.set(next);
    }
    this.tourProgress.set(0);
  }

  nextTourScene(): void {
    this.goTourScene(this.tourIdx() + 1);
  }

  prevTourScene(): void {
    this.goTourScene(this.tourIdx() - 1);
  }

  private startTourLoop(): void {
    this.stopTourLoop();
    this.tourTimer = setInterval(() => {
      if (!this.tourPlaying()) return;
      const nextP = this.tourProgress() + 2;
      if (nextP >= 100) {
        this.goTourScene(this.tourIdx() + 1);
      } else {
        this.tourProgress.set(nextP);
      }
    }, 110);
  }

  private stopTourLoop(): void {
    if (this.tourTimer) {
      clearInterval(this.tourTimer);
      this.tourTimer = null;
    }
  }

  onM2Input(event: Event): void {
    const val = Number((event.target as HTMLInputElement).value);
    if (!Number.isNaN(val)) this.calcM2.set(val);
  }
}
