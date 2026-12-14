import { Component, inject, input, signal } from '@angular/core';
import { errorMessage } from '../../shared/utils/error-message';
import { BasePageComponent } from '../../shared/components/base/base-page.component';
import { MatButtonModule } from '@angular/material/button';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { LoaderComponent } from '../../components/loader/loader.component';
import { GenericFormComponent } from '../../shared/components/generic-form/generic-form.component';
import { SharedModule } from '../../shared/shared.module';
import { MatTabsModule } from '@angular/material/tabs';
import { Paziente } from '../../models/paziente.model';
import { Referto } from '../../models/referto.model';
import { FormItem } from '../../shared/models/form-item.model';
import { FormConfigs } from '../../shared/constants/form-config.constant';
import { ValutazionePsicologica } from '../../models/valutazione-psicologica.model';
import { PercorsoTerapeutico } from '../../models/percorso-terapeutico.model';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { forkJoin, catchError, of, Observable } from 'rxjs';
import { PazienteService } from '../../services/paziente.service';
import { RefertoService } from '../../services/referto.service';
import { PercorsoTerapeuticoService } from '../../services/percorso-terapeutico.service';
import { ValutazionePsicologicaService } from '../../services/valutazione-psicologica.service';
import { RoutesEnum } from '../../shared/enums/routes.enum';
import { AllegatoService } from '../../services/allegato.service';
import { Allegato } from '../../models/allegato.model';
import { AuthService } from '../../shared/services/auth/auth.service';
import { AuthenticatedUser } from '../../models/authenticated-user.model';
import { jwtDecode } from 'jwt-decode';

@Component({
  selector: 'app-cartella-clinica',
  imports: [
    SharedModule,
    LoaderComponent,
    GenericFormComponent,
    MatChipsModule,
    MatTabsModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatProgressBarModule
  ],
  templateUrl: './cartella-clinica.component.html',
  styleUrl: './cartella-clinica.component.scss'
})
export class CartellaClinicaComponent extends BasePageComponent {

  readonly pazientiService = inject(PazienteService);
  readonly refertoService = inject(RefertoService);
  readonly percorsoService = inject(PercorsoTerapeuticoService);
  readonly valutazioniService = inject(ValutazionePsicologicaService);
  readonly allegatoService = inject(AllegatoService);
  readonly authService = inject(AuthService);

  paziente = signal<Paziente | null>(null);
  referti = signal<Referto[]>([]);
  valutazioni = signal<ValutazionePsicologica[]>([]);
  percorsi = signal<PercorsoTerapeutico[]>([]);
  allegati = signal<Allegato[]>([]);

  referto: Referto | null = null;

  refertoSelezionato = signal<Referto | null>(null);
  valutazioneSelezionata = signal<ValutazionePsicologica | null>(null);
  percorsoSelezionato = signal<PercorsoTerapeutico | null>(null);
  isExporting = signal(false);

  pazienteId = input<number>();

  readonly today = new Date();

  anagraficaFields: FormItem[] = FormConfigs.FORM_ANAGRAFICA_PAZIENTE_FIELDS;
  refertiFields: FormItem[] = FormConfigs.FORM_REFERTO_FIELDS;
  valutazioneFields: FormItem[] = FormConfigs.FORM_VALUTAZIONE_PSICOLOGICA_FIELDS;
  percorsoFields: FormItem[] = FormConfigs.FORM_PERCORSO_TERAPEUTICO_FIELDS;

  userRole = '';
  isMedico = false;

  constructor() {
    super();
    const user = this.authService.getStoredUsed();
    if (user?.authentication) {
      const decoded = jwtDecode<AuthenticatedUser>(user.authentication);
      this.userRole = decoded.authorities[0] || '';
      this.isMedico = this.userRole === 'MEDICO';
    }
  }

  override ngOnInit(): void {
    if (this.pazienteId()) {
      this.loadCartellaClinica(this.pazienteId()!);
    }
  }

  loadCartellaClinica(pazienteId: number) {
    this.isLoading = true;
    // Ogni sezione fallisce in modo indipendente: se il backend nega una parte
    // (es. i percorsi a un tutore) il resto della cartella viene comunque mostrato.
    forkJoin({
      paziente: this.pazientiService.getById(pazienteId).pipe(catchError(err => this.sezioneNonDisponibile(err, null))),
      referti: this.refertoService.listaRefertiPaziente(pazienteId).pipe(catchError(err => this.sezioneNonDisponibile(err, []))),
      percorsi: this.percorsoService.getByPaziente(pazienteId).pipe(catchError(err => this.sezioneNonDisponibile(err, []))),
      valutazioni: this.valutazioniService.getByPaziente(pazienteId).pipe(catchError(err => this.sezioneNonDisponibile(err, []))),
      allegati: this.allegatoService.getByPazienteId(pazienteId).pipe(catchError(err => this.sezioneNonDisponibile(err, [])))
    }).subscribe({
      next: ({ paziente, referti, percorsi, valutazioni, allegati }) => {
        this.paziente.set(paziente.data);
        this.referti.set(referti.data ?? []);
        this.percorsi.set(percorsi.data ?? []);
        this.valutazioni.set(valutazioni.data ?? []);
        this.allegati.set(allegati.data ?? []);
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Errore durante il caricamento della cartella clinica:', error);
        this.isLoading = false;
      }
    });
  }

  /** Punteggi di una valutazione (stringa JSON dal backend) come elenco chiave/valore; vuoto se assenti o non validi */
  punteggiDi(v: ValutazionePsicologica | null): { key: string; value: unknown }[] {
    if (!v?.punteggi) return [];
    try {
      const obj = JSON.parse(v.punteggi);
      return obj && typeof obj === 'object' && !Array.isArray(obj)
        ? Object.entries(obj).map(([key, value]) => ({ key, value }))
        : [];
    } catch {
      return [];
    }
  }

  /** "Nome Cognome" dello specialista, o stringa vuota se il backend non lo fornisce */
  nomeMedico(r: { medicoNome?: string; medicoCognome?: string }): string {
    return `${r.medicoNome ?? ''} ${r.medicoCognome ?? ''}`.trim();
  }

  /** Valore di ripiego per una sezione che il backend non restituisce (es. accesso negato). */
  private sezioneNonDisponibile(err: unknown, fallback: any): Observable<any> {
    console.warn('Sezione della cartella clinica non disponibile:', err);
    return of({ data: fallback });
  }

  /** True se il campo clinico contiene un'informazione reale (non vuoto né "nessuna"/"-"). */
  haValore(testo: string | null | undefined): boolean {
    const t = (testo ?? '').trim().toLowerCase();
    return t !== '' && !['nessuna', 'nessuno', 'no', '-', '—', 'n.d.', 'nd'].includes(t);
  }

  getAllegatiPerPrenotazione(prenotazioneId: number): Allegato[] {
    return this.allegati().filter(a => a.prenotazione?.id === prenotazioneId);
  }

  getIconaAllegato(tipoFile: string): string {
    if (tipoFile === 'PDF') return 'picture_as_pdf';
    if (['JPG', 'JPEG', 'PNG'].includes(tipoFile)) return 'image';
    return 'attach_file';
  }

  get refertoSelezionatoFlat(): Referto | null {
    const r = this.refertoSelezionato();
    if (!r) return null;
    return {
      ...r,
      ...r.parametriVitali
    };
  }


  selezionaReferto(referto: Referto): void {
    this.refertoSelezionato.set(this.refertoSelezionato()?.id === referto.id ? null : referto);
  }

  toggleReferto(referto: Referto): void {
    this.refertoSelezionato.set(this.refertoSelezionato()?.id === referto.id ? null : referto);
  }

  toggleValutazione(v: ValutazionePsicologica): void {
    this.valutazioneSelezionata.set(this.valutazioneSelezionata()?.id === v.id ? null : v);
  }

  togglePercorso(p: PercorsoTerapeutico): void {
    this.percorsoSelezionato.set(this.percorsoSelezionato()?.id === p.id ? null : p);
  }

  getProgressoPercorso(p: PercorsoTerapeutico): number {
    if (!p.numeroSedutePreviste || p.numeroSedutePreviste === 0) return 0;
    return Math.round(((p.numeroSeduteEffettuate ?? 0) / p.numeroSedutePreviste) * 100);
  }

  async exportPdf(): Promise<void> {
    // console.log('exportPdf chiamato, isExporting:', this.isExporting());
    // if (this.isExporting()) return;
    // this.isExporting.set(true);
    // try {
    //   const html2canvas = (await import('html2canvas')).default;
    //   const jsPDF = (await import('jspdf')).default;

    //   const element = document.querySelector('.cartella-pdf-content') as HTMLElement;
    //   console.log('element trovato:', element);
    //   if (!element) {
    //     console.error('Elemento PDF non trovato');
    //     return;
    //   }

    //   const canvas = await html2canvas(element, {
    //     scale: 2,
    //     useCORS: true,
    //     backgroundColor: '#f8f6f1',
    //     logging: false,
    //     ignoreElements: (el) => {
    //       // Ignora elementi Material che causano problemi
    //       return el.tagName?.toLowerCase().startsWith('mat-');
    //     },
    //     onclone: (clonedDoc) => {
    //       const allElements = clonedDoc.querySelectorAll<HTMLElement>('*');
    //       allElements.forEach(el => {
    //         try {
    //           const computed = window.getComputedStyle(el);
    //           if (computed.color?.includes('color(') ||
    //             computed.backgroundColor?.includes('color(')) {
    //             el.style.color = '#000000';
    //             el.style.backgroundColor = 'transparent';
    //           }
    //         } catch { /* ignora */ }
    //       });
    //     }
    //   });
    //   const imgData = canvas.toDataURL('image/png');
    //   const pdf = new jsPDF('p', 'mm', 'a4');
    //   const pdfWidth = pdf.internal.pageSize.getWidth();
    //   const pdfHeight = pdf.internal.pageSize.getHeight();
    //   const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    //   let heightLeft = imgHeight;
    //   let position = 0;

    //   pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    //   heightLeft -= pdfHeight;

    //   while (heightLeft > 0) {
    //     position -= pdfHeight;
    //     pdf.addPage();
    //     pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, imgHeight);
    //     heightLeft -= pdfHeight;
    //   }

    //   const nome = this.paziente()
    //     ? `${this.paziente()!.cognome}_${this.paziente()!.nome}`
    //     : 'cartella';
    //   pdf.save(`CartellaClinaca_${nome}_${new Date().toISOString().split('T')[0]}.pdf`);
    //   this.snackBar.openSnackBar('PDF scaricato con successo', 'Chiudi');

    // } catch (err) {
    //   console.error('Errore PDF:', err);
    //   this.snackBar.openSnackBar('Errore durante la generazione del PDF', 'Chiudi');
    // } finally {
    //   this.isExporting.set(false);
    // }
  }

  getInitials(paziente: Paziente | null): string {
    if (!paziente) return '?';
    return `${paziente.nome?.charAt(0) ?? ''}${paziente.cognome?.charAt(0) ?? ''}`.toUpperCase();
  }

  getEta(dataNascita: Date): number {
    if (!dataNascita) return 0;
    const oggi = new Date();
    const nascita = new Date(dataNascita);
    let eta = oggi.getFullYear() - nascita.getFullYear();
    const m = oggi.getMonth() - nascita.getMonth();
    if (m < 0 || (m === 0 && oggi.getDate() < nascita.getDate())) eta--;
    return eta;
  }

  getStatoClass(stato: string): string {
    const s = stato?.toLowerCase() ?? '';
    if (s.includes('complet')) return 'chip-completata';
    if (s.includes('conferm')) return 'chip-confermata';
    if (s.includes('attesa')) return 'chip-attesa';
    if (s.includes('annull') || s.includes('cancel')) return 'chip-annullata';
    return '';
  }

  getStatoPercorsoClass(stato: string): string {
    switch (stato) {
      case 'ATTIVO': return 'stato-attivo';
      case 'CONCLUSO': return 'stato-concluso';
      case 'SOSPESO': return 'stato-sospeso';
      default: return '';
    }
  }

  apriPrenotazione(prenotazioneId: number): void {
    this.router.navigate(['/prenotazioni', prenotazioneId]);
  }

  creaNuovoPercorsoTerapeutico(): void {
    const route = RoutesEnum.PAZIENTE + `/${this.paziente()?.id}/percorsi/nuovo`;

    this.router.navigate([route]);
  }

  creaNuovaValutazionePsicologica(): void {
    const route = RoutesEnum.PAZIENTE + `/${this.paziente()?.id}/valutazioni/nuova`;
    this.router.navigate([route]);
  }

  /** Scarica il PDF ufficiale della cartella, generato dal backend (e registrato nel registro accessi). */
  scaricaPdf(): void {
    const id = this.paziente()?.id;
    if (!id || this.isExporting()) return;
    this.isExporting.set(true);
    this.pazientiService.downloadCartellaClinica(id).subscribe({
      next: ({ blob, nomeFile }) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = nomeFile;
        link.click();
        window.URL.revokeObjectURL(url);
        link.remove();
        this.isExporting.set(false);
      },
      error: (err) => {
        console.error('Errore nella generazione del PDF:', err);
        this.snackBar.openSnackBar(errorMessage(err, 'Impossibile generare il PDF della cartella clinica'), 'Chiudi');
        this.isExporting.set(false);
      }
    });
  }

  tornaIndietro(): void {
    this.location.back();
  }

  scaricaAllegato(allegato: Allegato): void {
    this.allegatoService.downloadAllegato(allegato.id).subscribe({
      next: (blob: Blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = allegato.nomeFile || `allegato-${allegato.id}`;
        link.click();
        window.URL.revokeObjectURL(url);
        link.remove();

        this.snackBar.openSnackBar('Download avviato', 'Chiudi');
      },
      error: (err) => {
        console.error('Errore durante il download:', err);
        this.snackBar.openSnackBar(errorMessage(err, 'Errore nel download del file'), 'Chiudi');
      }
    });
  }
}
