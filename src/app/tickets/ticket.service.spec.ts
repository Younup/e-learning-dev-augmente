import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { TicketService } from './ticket.service';

describe('TicketService', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('retourne des tickets', async () => {
    const service = TestBed.inject(TicketService);
    const promise = firstValueFrom(service.getTickets());
    await vi.advanceTimersByTimeAsync(300);
    const tickets = await promise;
    expect(tickets.length).toBeGreaterThan(0);
  });
});
