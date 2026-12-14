export interface Referto {
    id: number;
    titolo: string;
    dataEmissione: Date;
    tipoReferto: string;
    /** Specialista che ha emesso il referto (dal RefertoDTO del backend) */
    medicoNome?: string;
    medicoCognome?: string;
    medicoSpecializzazione?: string;
    diagnosi: string;
    hasAllegati: boolean;
    isFirmato?: boolean;
    parametriVitali?: ParametriVitali;
    // Campi restituiti dal backend (RefertoDTO), usati nella cartella e nella stampa
    uuid?: string;
    anamnesi?: string;
    esameObiettivo?: string;
    terapia?: string;
    prescrizioni?: string;
    noteMediche?: string;
    esamiRichiesti?: string;
    prossimoControllo?: string;
    dataFirma?: string;
}

export interface RefertoCreate {
    id?: number;
    prenotazioneId?: number;
    tipoReferto: string;
    titolo: string;
    anamnesi?: string;
    esameObiettivo?: string;
    diagnosi: string;
    terapia?: string;
    prescrizioni?: string;
    noteMediche?: string;
    parametriVitali?: ParametriVitali;
    esamiRichiesti?: string;
    prossimoControllo?: string; // LocalDate → stringa ISO
}

export interface ParametriVitali {
    pressioneSistolica?: number;
    pressioneDiastolica?: number;
    frequenzaCardiaca?: number;
    temperatura?: number;
    peso?: number;
    altezza?: number;
    saturazione?: number;
}