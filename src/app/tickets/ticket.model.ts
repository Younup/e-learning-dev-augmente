export interface Ticket {
  id: number;
  title: string;
  description?: string | null;
  status: string;
  priority: string;
  assignee?: string | null;
  createdAt: string;
}
