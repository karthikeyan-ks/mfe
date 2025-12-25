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
      // Accept messages from shell app (localhost:4200) or same origin
      if (event.origin === window.location.origin || 
          event.origin.includes('localhost:4200') ||
          event.origin.includes('localhost:4202')) {
        this.messageSubject.next(event.data);
      }
    });
  }

  sendMessage(type: string, payload?: any): void {
    const message: MFEMessage = {
      type,
      payload,
      source: 'remote'
    };
    
    // Send to parent window (shell) or use postMessage
    if (window.parent && window.parent !== window) {
      window.parent.postMessage(message, '*');
    } else {
      window.postMessage(message, '*');
    }
    
    // Also broadcast to same window
    window.dispatchEvent(new CustomEvent('mfe-message', { detail: message }));
  }
}

