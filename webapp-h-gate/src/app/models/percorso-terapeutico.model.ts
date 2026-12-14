export interface PercorsoTerapeutico {
    id: number;
    pazienteId: number;
    medicoId: number;
    titolo: string;
    obiettivi?: string;
    dataInizio: Date;
    dataFinePrevista?: Date;
    stato: 'ATTIVO' | 'CONCLUSO' | 'SOSPESO';
    numeroSedutePreviste?: number;
    numeroSeduteEffettuate?: number;
    /** Nome e cognome dello specialista, come restituiti dal backend (DTO) */
    medicoNome?: string;
    medicoCognome?: string;
}