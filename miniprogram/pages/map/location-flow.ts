export type LocationOutcome = 'granted' | 'denied' | 'unavailable';

export interface LocationRequest { id: number; }

export class LocationRequestGate {
  private nextId = 1;
  private activeId: number | null = null;

  begin(): LocationRequest | null {
    if (this.activeId !== null) return null;
    const request = { id: this.nextId };
    this.nextId += 1;
    this.activeId = request.id;
    return request;
  }

  finish(request: LocationRequest): boolean {
    if (request.id !== this.activeId) return false;
    this.activeId = null;
    return true;
  }

  get isPending(): boolean { return this.activeId !== null; }
}
