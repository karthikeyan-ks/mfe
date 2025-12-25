import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface AppMessage {
  type: string;
  payload?: any;
  source?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MessageService {
  private messageSubject = new Subject<AppMessage>();
  public messages$: Observable<AppMessage> = this.messageSubject.asObservable();

  private readonly REMOTE_ORIGIN = 'http://localhost:4202';
  private readonly SHELL_ORIGIN = 'http://localhost:4201';

  constructor() {
    // Listen for messages from shell
    window.addEventListener('message', (event: MessageEvent) => {
      // Accept messages from same origin (module federation) or known origins
      if (event.origin === window.location.origin || 
          event.origin === this.REMOTE_ORIGIN || 
          event.origin === this.SHELL_ORIGIN ||
          (event.data && (event.data as any).source)) {
        // Only process messages that have our expected structure
        if (event.data && (event.data as any).type) {
          this.messageSubject.next({
            type: (event.data as any).type,
            payload: (event.data as any).payload,
            source: (event.data as any).source || event.origin
          });
        }
      }
    });
  }

  sendToShell(type: string, payload?: any): void {
    // Send message to shell app (use '*' since both apps are in same window)
    window.postMessage(
      { type, payload, source: 'remote' },
      '*'
    );
  }

  sendToRemote(type: string, payload?: any): void {
    // Send message within remote app (or broadcast)
    window.postMessage(
      { type, payload, source: 'remote' },
      '*'
    );
  }

  broadcast(type: string, payload?: any): void {
    // Broadcast message to all windows
    window.postMessage(
      { type, payload, source: 'remote' },
      '*'
    );
  }
}

