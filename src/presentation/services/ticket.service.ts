import { UuidAdapter } from "../../config/uuid.adapter";
import { Ticket } from "../../domain/interfaces/ticket";
import { WssService } from "./wss.service";

export class TicketService {

    constructor(
        private readonly wssService = WssService.instance,
    ) { }

    // ================================
    // DATA
    // ================================

    private readonly _tickets: Ticket[] = [
        { id: UuidAdapter.v4(), number: 1, createdAt: new Date(), done: false },
        { id: UuidAdapter.v4(), number: 2, createdAt: new Date(), done: false },
        { id: UuidAdapter.v4(), number: 3, createdAt: new Date(), done: false },
        { id: UuidAdapter.v4(), number: 4, createdAt: new Date(), done: false },
        { id: UuidAdapter.v4(), number: 5, createdAt: new Date(), done: false },
        { id: UuidAdapter.v4(), number: 6, createdAt: new Date(), done: false },
    ];


    private readonly workingOnTickets: Ticket[] = [];

    // ================================
    // GETTERS
    // ================================

    public get allTickets(): Ticket[] {
        return this._tickets;
    }


    public get pendingTickets(): Ticket[] {
        return this._tickets.filter(
            ticket => !ticket.handleAtDesk && !ticket.done
        );
    }

    public get last4WorkingOnTickets(): Ticket[] {
        // ⚠️ slice NO muta el array
        return this.workingOnTickets.slice(0, 4);
    }

    public get lastTicketNumber(): number {
        return this._tickets.length > 0
            ? this._tickets.at(-1)!.number
            : 0;
    }

    // ================================
    // ACTIONS
    // ================================

    public createTicket(): Ticket {
        const ticket: Ticket = {
            id: UuidAdapter.v4(),
            number: this.lastTicketNumber + 1,
            createdAt: new Date(),
            done: false,
            handleAt: undefined,
            handleAtDesk: undefined,
        };

        this._tickets.push(ticket);

        this.emitAll();

        return ticket;
    }

    public drawTicket(desk: string) {
        const ticket = this._tickets.find(
            t => !t.handleAtDesk && !t.done
        );

        if (!ticket) {
            return { status: 'error', message: 'No pending tickets' };
        }

        ticket.handleAtDesk = desk;
        ticket.handleAt = new Date();

        this.workingOnTickets.unshift({ ...ticket });

        this.emitAll();

        return { status: 'ok', ticket };
    }

    public onFinishedTicket(id: string) {
        const ticket = this._tickets.find(t => t.id === id);
        if (!ticket) {
            return { status: 'error', message: 'Ticket not found' };
        }

        // marcar como terminado
        ticket.done = true;

        // remover de workingOnTickets
        const index = this.workingOnTickets.findIndex(t => t.id === id);
        if (index !== -1) {
            this.workingOnTickets.splice(index, 1);
        }

        this.emitAll();

        return { status: 'ok' };
    }

    // ================================
    // WEBSOCKET EMITTERS
    // ================================

    private emitAll() {
        this.onTicketNumberChanged();
        this.onWorkingOnChanged();
    }

    private onTicketNumberChanged() {
        this.wssService.sendMessage(
            'on-ticket-count-changed',
            this.pendingTickets.length
        );
    }

    private onWorkingOnChanged() {
        this.wssService.sendMessage(
            'on-working-changed',
            this.last4WorkingOnTickets
        );
    }
}
