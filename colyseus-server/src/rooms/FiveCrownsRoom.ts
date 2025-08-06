import { Room, Client } from 'colyseus';

interface Player { hand: string[]; score: number; }
interface State {
    players: { [sessionId: string]: Player };
    deck: string[];
    discardPile: string[];
    currentTurn: string;
}

export class FiveCrownsRoom extends Room<State> {
    onCreate() {
        this.setState({ players: {}, deck: [], discardPile: [], currentTurn: '' });
        this.onMessage('playCard', (client, card: string) => this.handlePlay(client, card));
    }

    onJoin(client: Client) {
        this.state.players[client.sessionId] = { hand: [], score: 0 };
        if (!this.state.currentTurn) {
            this.state.currentTurn = client.sessionId;
        }
    }

    handlePlay(client: Client, card: string) {
        if (client.sessionId !== this.state.currentTurn) return;
        this.state.discardPile.push(card);
        const ids = Object.keys(this.state.players);
        const nextIndex = (ids.indexOf(client.sessionId) + 1) % ids.length;
        this.state.currentTurn = ids[nextIndex];
    }
}