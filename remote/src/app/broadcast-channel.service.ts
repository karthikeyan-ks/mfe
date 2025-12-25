import { Injectable, OnDestroy } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface BroadcastMessage {
  type: string;
  payload?: any;
  source: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class BroadcastChannelService implements OnDestroy {
  private messageSubject = new Subject<BroadcastMessage>();
  public messages$: Observable<BroadcastMessage> = this.messageSubject.asObservable();

  private readonly CHANNEL_NAME = 'mfe-communication-channel';
  private readonly SHELL_SOURCE = 'shell';
  private readonly REMOTE_SOURCE = 'remote';
  private broadcastChannel: BroadcastChannel;

  constructor() {
    // Create broadcast channel
    this.broadcastChannel = new BroadcastChannel(this.CHANNEL_NAME);

    // Listen for messages from shell
    this.broadcastChannel.addEventListener('message', (event: MessageEvent) => {
      const message = event.data as BroadcastMessage;
      
      // Only process messages from shell
      if (message && message.source === this.SHELL_SOURCE) {
        this.messageSubject.next(message);
        console.log('[Remote] Received broadcast message:', message);
      }
    });

    // Handle errors
    this.broadcastChannel.addEventListener('messageerror', (event) => {
      console.error('[Remote] Broadcast channel message error:', event);
    });
  }

  // Send message to shell via broadcast channel
  sendToShell(type: string, payload?: any): void {
    const message: BroadcastMessage = {
      type,
      payload,
      source: this.REMOTE_SOURCE,
      timestamp: new Date().toISOString()
    };

    try {
      this.broadcastChannel.postMessage(message);
      console.log('[Remote] Sent broadcast message to shell:', message);
    } catch (error) {
      console.error('[Remote] Error sending broadcast message:', error);
    }
  }

  // Broadcast message to all listeners
  broadcast(type: string, payload?: any): void {
    const message: BroadcastMessage = {
      type,
      payload,
      source: this.REMOTE_SOURCE,
      timestamp: new Date().toISOString()
    };

    try {
      this.broadcastChannel.postMessage(message);
    } catch (error) {
      console.error('[Remote] Error broadcasting message:', error);
    }
  }

  ngOnDestroy(): void {
    // Close the broadcast channel when service is destroyed
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
    }
  }
}

