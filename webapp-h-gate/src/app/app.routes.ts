import { Routes } from '@angular/router';
import { RoutesEnum } from './shared/enums/routes.enum';
import { HomepageComponent } from './components/homepage/homepage.component';
import { authGuard } from './shared/guards/auth.guard';
import { LoginComponent } from './components/login/login.component';
import { roleGuard } from './shared/guards/role.guard';
import { ROLE_VISIBILITY } from './shared/constants/role-visibility.constants';

export const routes: Routes = [
    {
        path: '',
        component: HomepageComponent,
        canActivate: [authGuard],
        children: [
            {
                path: RoutesEnum.PROFILE,
                loadComponent: () => import('./pages/profile/profile.component').then(m => m.ProfileComponent)
            },
            {
                path: RoutesEnum.DASHBOARD_TUTORE,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.DASHBOARD_TUTORE },
                loadComponent: () => import('./pages/dashboard-paziente/dashboard-paziente.component').then(m => m.DashboardPazienteComponent)

            },
            {
                path: RoutesEnum.DASHBOARD_MEDICO,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.DASHBOARD_MEDICO },
                loadComponent: () => import('./pages/dashboard-medico/dashboard-medico.component').then(m => m.DashboardMedicoComponent)
            },
            {
                path: RoutesEnum.DASHBOARD_AMMINISTRATORE,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.DASHBOARD_AMMINISTRATORE },
                loadComponent: () => import('./pages/dashboard-admin/dashboard-admin.component').then(m => m.DashboardAdminComponent)
            },
            {
                path: RoutesEnum.PRENOTAZIONI,
                children: [
                    {
                        path: '',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.PRENOTAZIONI_LIST },
                        loadComponent: () => import('./pages/prenotazioni-list/prenotazioni-list.component').then(m => m.PrenotazioniListComponent)
                    },
                    {

                        path: 'nuova',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.PRENOTAZIONI_LIST },
                        loadComponent: () => import('./components/nuova-prenotazione/nuova-prenotazione.component').then(m => m.NuovaPrenotazioneComponent)

                    },
                    {
                        path: ':prenotazioneId',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.PRENOTAZIONI_DETTAGLIO },
                        loadComponent: () => import('./pages/dettaglio-prenotazione/dettaglio-prenotazione.component').then(m => m.DettaglioPrenotazioneComponent)
                    }
                ]

            },
            {
                path: RoutesEnum.AGENDA,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.AGENDA },
                loadComponent: () => import('./pages/agenda-medico/agenda-medico.component').then(m => m.AgendaMedicoComponent)
            },
            {
                path: RoutesEnum.REFERTO,
                children: [
                    {
                        path: '',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.REFERTI_LIST },
                        loadComponent: () => import('./pages/lista-referti/lista-referti.component').then(m => m.ListaRefertiComponent)
                    },
                    {
                        path: ':pazienteId',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.REFERTO },
                        loadComponent: () => import('./pages/cartella-clinica/cartella-clinica.component').then(m => m.CartellaClinicaComponent)
                    }
                ]

            },
            {
                path: RoutesEnum.PAZIENTE,
                children: [
                    {
                        path: '',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.PAZIENTI_LIST },
                        loadComponent: () => import('./pages/lista-pazienti/lista-pazienti.component').then(m => m.ListaPazientiComponent)
                    },
                    {
                        // Il parametro deve chiamarsi come l'input del componente (pazienteId), letto con withComponentInputBinding
                        path: ':pazienteId',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.CARTELLA_CLINICA },
                        loadComponent: () => import('./pages/cartella-clinica/cartella-clinica.component').then(m => m.CartellaClinicaComponent)
                    },
                    {
                        path: ':id/percorsi/nuovo',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.CARTELLA_CLINICA },
                        loadComponent: () => import('./pages/percorso-terapeutico/percorso-terapeutico.component').then(m => m.PercorsoTerapeuticoComponent)
                    },
                    {
                        path: ':id/percorsi/:percorsoId',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.CARTELLA_CLINICA },
                        loadComponent: () => import('./pages/percorso-terapeutico/percorso-terapeutico.component').then(m => m.PercorsoTerapeuticoComponent)
                    },
                    {
                        path: ':id/valutazioni/nuova',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.CARTELLA_CLINICA },
                        loadComponent: () => import('./pages/valutazione-psicologica/valutazione-psicologica.component').then(m => m.ValutazionePsicologicaComponent)
                    },
                    {
                        path: ':id/valutazioni/:valutazioneId',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.CARTELLA_CLINICA },
                        loadComponent: () => import('./pages/valutazione-psicologica/valutazione-psicologica.component').then(m => m.ValutazionePsicologicaComponent)
                    }
                ]
            },
            {
                path: RoutesEnum.APPROVAZIONI,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.APPROVAZIONI },
                loadComponent: () => import('./pages/approvazioni/approvazioni.component').then(m => m.ApprovazioniComponent)
            },
            {
                path: RoutesEnum.REGISTRO_ACCESSI,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.REGISTRO_ACCESSI },
                loadComponent: () => import('./pages/registro-accessi/registro-accessi.component').then(m => m.RegistroAccessiComponent)
            },
            {
                path: RoutesEnum.PRIVACY,
                canActivate: [roleGuard],
                data: { roles: ROLE_VISIBILITY.PRIVACY },
                loadComponent: () => import('./pages/privacy/privacy.component').then(m => m.PrivacyComponent)
            },
            {
                path: RoutesEnum.MEDICO,
                children: [
                    {
                        path: '',
                        canActivate: [roleGuard],
                        data: { roles: ROLE_VISIBILITY.MEDICI_LIST },
                        loadComponent: () => import('./pages/lista-medici/lista-medici.component').then(m => m.ListaMediciComponent)
                    },
                ]
            }

        ]
    },
    {
        path: RoutesEnum.LOGIN,
        component: LoginComponent
    },
    {
        path: RoutesEnum.REGISTER,
        loadComponent: () => import('./pages/register/register.component').then(m => m.RegisterComponent)
    },
    {
        path: '**',
        redirectTo: RoutesEnum.PROFILE
    }
];
