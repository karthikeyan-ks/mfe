import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface CustomEventMessage {
  type: string;
  payload?: any;
  source: string;
  timestamp?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CustomEventService {
  private messageSubject = new Subject<CustomEventMessage>();
  public messages$: Observable<CustomEventMessage> = this.messageSubject.asObservable();

  private readonly EVENT_PREFIX = 'mfe-communication';
  private readonly SHELL_SOURCE = 'shell';
  private readonly REMOTE_SOURCE = 'remote';

  constructor() {
    // Listen for custom events from remote
    window.addEventListener(this.getEventName(this.REMOTE_SOURCE), (event: Event) => {
      const customEvent = event as CustomEvent;
      if (customEvent.detail) {
        const message: CustomEventMessage = {
          type: customEvent.detail.type || 'unknown',
          payload: customEvent.detail.payload,
          source: this.REMOTE_SOURCE,
          timestamp: customEvent.detail.timestamp || new Date().toISOString()
        };
        this.messageSubject.next(message);
        console.log('[Shell] Received custom event:', message);
      }
    });
  }

  // Send message to remote via custom event
  sendToRemote(type: string, payload?: any): void {
    const eventDetail = {
      type,
      payload,
      source: this.SHELL_SOURCE,
      timestamp: new Date().toISOString()
    };

    const customEvent = new CustomEvent(this.getEventName(this.SHELL_SOURCE), {
      detail: eventDetail,
      bubbles: true,
      cancelable: true
    });

    window.dispatchEvent(customEvent);
    console.log('[Shell] Dispatched custom event to remote:', eventDetail);
  }

  // Broadcast message to all listeners
  broadcast(type: string, payload?: any): void {
    const eventDetail = {
      type,
      payload,
      source: this.SHELL_SOURCE,
      timestamp: new Date().toISOString()
    };

    const customEvent = new CustomEvent(this.getEventName(this.SHELL_SOURCE), {
      detail: eventDetail,
      bubbles: true,
      cancelable: true
    });

    window.dispatchEvent(customEvent);
  }

  private getEventName(source: string): string {
    return `${this.EVENT_PREFIX}-${source}`;
  }
}

