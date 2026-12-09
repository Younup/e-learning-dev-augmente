import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Ticket } from './ticket.model';
import { TicketService } from './ticket.service';

@Component({
  selector: 'app-ticket-list',
  imports: [DatePipe],
  templateUrl: './ticket-list.html',
  styleUrl: './ticket-list.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TicketList {
  private readonly ticketService = inject(TicketService);

  // TODO: récupérer l'utilisateur connecté
  readonly currentUser = 'alice';

  readonly tickets = signal<Ticket[]>([]);
  readonly loading = signal(true);
  readonly mineOnly = signal(false);
  readonly hideDone = signal(false);

  constructor() {
    this.ticketService.getTickets().subscribe((tickets) => {
      console.log('tickets reçus', tickets.length);
      // les plus récents en premier
      this.tickets.set(tickets.sort((a, b) => b.createdAt.localeCompare(a.createdAt)));
      this.loading.set(false);
    });
  }

  visibleTickets(): Ticket[] {
    let result = this.tickets();
    if (this.mineOnly()) {
      result = result.filter((t) => t.assignee === this.currentUser);
    }
    if (this.hideDone()) {
      result = result.filter((t) => t.status !== 'done');
    }
    return result;
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'open':
        return 'Ouvert';
      case 'in_progress':
        return 'En cours';
      case 'done':
        return 'Terminé';
      default:
        return status;
    }
  }

  onMineChange(event: any) {
    this.mineOnly.set(event.target.checked);
  }

  onHideDoneChange(event: any) {
    this.hideDone.set(event.target.checked);
  }
}
