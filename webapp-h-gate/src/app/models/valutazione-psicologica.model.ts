export interface ValutazionePsicologica {
    id: number;
    pazienteId: number;
    medicoId: number;
    dataValutazione: Date;
    tipoTest: string;
    /** Punteggi come stringa JSON, es. '{"QI totale": 102}' (così li salva e restituisce il backend) */
    punteggi?: string;
    interpretazione?: string;
    /** Nome e cognome dello specialista, come restituiti dal backend (DTO) */
    medicoNome?: string;
    medicoCognome?: string;
}