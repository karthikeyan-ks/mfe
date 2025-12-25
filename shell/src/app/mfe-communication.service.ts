import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface MFEMessage {
  type: string;
  payload?: any;
  source?: string;
}

@Injectable({
  providedIn: 'root'
})
export class MFECommunicationService {
  private messageSubject = new Subject<MFEMessage>();
  public message$: Observable<MFEMessage> = this.messageSubject.asObservable();

  constructor() {
    this.init();
  }

  private init(): void {
    window.addEventListener('message', (event: MessageEvent) => {
      // Accept messages from remote app (localhost:4202) or same origin
      if (event.origin === window.location.origin || 
          event.origin.includes('localhost:4202') ||
          event.origin.includes('localhost:4200')) {
        this.messageSubject.next(event.data);
      }
    });
  }

  sendMessage(type: string, payload?: any): void {
    const message: MFEMessage = {
      type,
      payload,
      source: 'shell'
    };
    
    // Send to all iframes or use postMessage to parent/opener
    window.postMessage(message, '*');
    
    // Also broadcast to same window (for same-origin communication)
    window.dispatchEvent(new CustomEvent('mfe-message', { detail: message }));
  }
}

