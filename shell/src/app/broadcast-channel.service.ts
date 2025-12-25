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

    // Listen for messages from remote
    this.broadcastChannel.addEventListener('message', (event: MessageEvent) => {
      const message = event.data as BroadcastMessage;
      
      // Only process messages from remote
      if (message && message.source === this.REMOTE_SOURCE) {
        this.messageSubject.next(message);
        console.log('[Shell] Received broadcast message:', message);
      }
    });

    // Handle errors
    this.broadcastChannel.addEventListener('messageerror', (event) => {
      console.error('[Shell] Broadcast channel message error:', event);
    });
  }

  // Send message to remote via broadcast channel
  sendToRemote(type: string, payload?: any): void {
    const message: BroadcastMessage = {
      type,
      payload,
      source: this.SHELL_SOURCE,
      timestamp: new Date().toISOString()
    };

    try {
      this.broadcastChannel.postMessage(message);
      console.log('[Shell] Sent broadcast message to remote:', message);
    } catch (error) {
      console.error('[Shell] Error sending broadcast message:', error);
    }
  }

  // Broadcast message to all listeners
  broadcast(type: string, payload?: any): void {
    const message: BroadcastMessage = {
      type,
      payload,
      source: this.SHELL_SOURCE,
      timestamp: new Date().toISOString()
    };

    try {
      this.broadcastChannel.postMessage(message);
    } catch (error) {
      console.error('[Shell] Error broadcasting message:', error);
    }
  }

  ngOnDestroy(): void {
    // Close the broadcast channel when service is destroyed
    if (this.broadcastChannel) {
      this.broadcastChannel.close();
    }
  }
}

