import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { TicketList } from './ticket-list';
import { Ticket } from './ticket.model';
import { TicketService } from './ticket.service';

const FIXTURES: Ticket[] = [
  {
    id: 1,
    title: 'Bug de connexion',
    description: 'SSO en erreur',
    status: 'open',
    priority: 'high',
    assignee: 'alice',
    createdAt: '2026-03-03T09:00:00Z',
  },
  {
    id: 2,
    title: 'Export CSV',
    description: 'Fichier tronqué',
    status: 'in_progress',
    priority: 'medium',
    assignee: 'bob',
    createdAt: '2026-03-02T09:00:00Z',
  },
  {
    id: 3,
    title: "Page d'accueil",
    description: 'Fautes de frappe',
    status: 'done',
    priority: 'low',
    assignee: 'alice',
    createdAt: '2026-03-01T09:00:00Z',
  },
];

describe('TicketList', () => {
  async function setup(tickets: Ticket[] = FIXTURES) {
    TestBed.configureTestingModule({
      imports: [TicketList],
      providers: [{ provide: TicketService, useValue: { getTickets: () => of(tickets) } }],
    });
    const fixture = TestBed.createComponent(TicketList);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    return {
      fixture,
      el,
      rows: () => el.querySelectorAll('[data-testid="ticket-row"]'),
      toggle: async (testId: string) => {
        (el.querySelector(`[data-testid="${testId}"]`) as HTMLInputElement).click();
        await fixture.whenStable();
      },
    };
  }

  it('should create', async () => {
    const { fixture } = await setup();
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('affiche tous les tickets par défaut', async () => {
    const { rows } = await setup();
    expect(rows().length).toBe(3);
  });

  it('masque les tickets terminés', async () => {
    const { rows, toggle } = await setup();
    await toggle('filter-hide-done');
    expect(rows().length).toBe(2);
  });

  it("n'affiche que mes tickets", async () => {
    const { rows, toggle } = await setup();
    await toggle('filter-mine');
    expect(rows().length).toBe(2);
  });

  it('affiche un message quand la liste est vide', async () => {
    const { el } = await setup([]);
    expect(el.querySelector('[data-testid="empty-state"]')).not.toBeNull();
  });
});
