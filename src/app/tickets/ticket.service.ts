import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { delay } from 'rxjs/operators';
import { Ticket } from './ticket.model';

// TODO: brancher l'API quand le backend sera disponible
// Les données ci-dessous proviennent de l'export de l'ancien outil de support.
const TICKETS: Ticket[] = [
  {
    id: 1,
    title: 'Impossible de se connecter avec le SSO',
    description: "Erreur 401 après la redirection vers le fournisseur d'identité.",
    status: 'open',
    priority: 'high',
    assignee: 'alice',
    createdAt: '2026-03-02T08:30:00Z',
  },
  {
    id: 2,
    title: 'Export CSV tronqué au-delà de 1000 lignes',
    description: 'Le fichier se termine au milieu de la ligne 1000.',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'bob',
    createdAt: '2026-03-09T14:10:00Z',
  },
  {
    id: 3,
    title: "Fautes de frappe sur la page d'accueil",
    status: 'done',
    priority: 'low',
    assignee: 'alice',
    createdAt: '2026-02-20T09:00:00Z',
  },
  {
    id: 4,
    title: 'Ajouter le mode sombre',
    description: null,
    status: 'open',
    priority: 'low',
    assignee: null,
    createdAt: '2026-03-12T16:45:00Z',
  },
  {
    id: 5,
    title: 'Régression sur le calcul de la TVA',
    description: "Depuis la 2.4, la TVA réduite n'est plus appliquée aux abonnements.",
    status: 'Done',
    priority: 'medium',
    assignee: 'bob',
    createdAt: '2026-03-05T11:20:00Z',
  },
  {
    id: 6,
    title: "Timeout sur l'API de facturation",
    description: 'Les requêtes dépassent 30 secondes en fin de mois.',
    status: 'in_progress',
    priority: 'HIGH',
    assignee: 'carol',
    createdAt: '2026-03-10T07:55:00Z',
  },
  {
    id: 7,
    title: 'Mail de confirmation envoyé en double',
    description: 'Le client reçoit deux e-mails à quelques secondes d’intervalle.',
    status: 'open',
    priority: 'medium',
    assignee: 'alice',
    createdAt: '2026-03-01T10:05:00Z',
  },
  {
    id: 8,
    title: 'Le bouton Payer reste grisé sur Safari',
    description: 'Reproduit sur Safari 17 uniquement.',
    status: 'open',
    priority: 'high',
    assignee: 'bob',
    createdAt: '2026-03-11T13:30:00Z',
  },
  {
    id: 9,
    title: 'Fuite mémoire sur le tableau de bord',
    description: "La consommation mémoire double après une heure d'utilisation.",
    status: 'done',
    priority: 'high',
    assignee: 'carol',
    createdAt: '2026-02-27T15:00:00Z',
  },
  {
    id: 10,
    title: 'Migrer le logo en SVG',
    description: '',
    status: 'in_progress',
    priority: 'low',
    assignee: 'alice',
    createdAt: '2026-03-03T09:40:00Z',
  },
  {
    id: 11,
    title: "Documenter l'API publique",
    status: 'open',
    priority: 'medium',
    createdAt: '2026-03-08T12:00:00Z',
  },
  {
    id: 12,
    title: 'Mise à jour des dépendances de sécurité',
    description: 'Voir le rapport de l’audit npm du mois dernier.',
    status: 'done',
    priority: 'medium',
    assignee: 'bob',
    createdAt: '2026-02-25T17:20:00Z',
  },
];

@Injectable({ providedIn: 'root' })
export class TicketService {
  getTickets(): Observable<Ticket[]> {
    console.log('TicketService: chargement des tickets');
    return of(TICKETS).pipe(delay(250));
  }
}
