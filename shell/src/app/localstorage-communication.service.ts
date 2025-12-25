import { Injectable } from '@angular/core';
import { Subject, Observable } from 'rxjs';

export interface StorageMessage {
  id: string;
  type: string;
  payload?: any;
  source: string;
  timestamp: string;
}

@Injectable({
  providedIn: 'root'
})
export class LocalStorageCommunicationService {
  private messageSubject = new Subject<StorageMessage>();
  public messages$: Observable<StorageMessage> = this.messageSubject.asObservable();

  private readonly STORAGE_KEY_PREFIX = 'mfe-comm-';
  private readonly SHELL_SOURCE = 'shell';
  private readonly REMOTE_SOURCE = 'remote';
  private readonly MESSAGE_INDEX_KEY = 'mfe-message-index';

  constructor() {
    // Listen for storage events from remote
    window.addEventListener('storage', (event: StorageEvent) => {
      if (event.key && event.key.startsWith(this.STORAGE_KEY_PREFIX + this.REMOTE_SOURCE)) {
        if (event.newValue) {
          try {
            const message: StorageMessage = JSON.parse(event.newValue);
            // Only process if message is from remote
            if (message.source === this.REMOTE_SOURCE) {
              this.messageSubject.next(message);
              console.log('[Shell] Received localStorage message:', message);
            }
          } catch (e) {
            console.error('[Shell] Error parsing storage message:', e);
          }
        }
      }
    });

    // Also listen to local changes (same window)
    this.setupLocalListener();
  }

  // Send message to remote via localStorage
  sendToRemote(type: string, payload?: any): void {
    const messageId = this.generateMessageId();
    const message: StorageMessage = {
      id: messageId,
      type,
      payload,
      source: this.SHELL_SOURCE,
      timestamp: new Date().toISOString()
    };

    const storageKey = this.getStorageKey(this.SHELL_SOURCE, messageId);
    const messageJson = JSON.stringify(message);

    // Store in localStorage
    localStorage.setItem(storageKey, messageJson);
    
    // Trigger storage event manually for same-window listeners
    this.triggerStorageEvent(storageKey, messageJson);

    // Clean up old messages after a delay
    setTimeout(() => {
      this.cleanupOldMessages(this.SHELL_SOURCE);
    }, 1000);

    console.log('[Shell] Sent localStorage message to remote:', message);
  }

  // Listen to local storage changes (for same-window communication)
  private setupLocalListener(): void {
    // Use a custom event or polling to detect local changes
    // Since storage event only fires in other windows, we need to check manually
    const checkInterval = setInterval(() => {
      this.checkForNewMessages();
    }, 100);

    // Clean up on service destruction would be ideal, but for simplicity we'll keep it running
  }

  private checkForNewMessages(): void {
    // Check for messages from remote
    const keys = Object.keys(localStorage);
    const remoteKeys = keys.filter(key => 
      key.startsWith(this.STORAGE_KEY_PREFIX + this.REMOTE_SOURCE)
    );

    remoteKeys.forEach(key => {
      try {
        const messageJson = localStorage.getItem(key);
        if (messageJson) {
          const message: StorageMessage = JSON.parse(messageJson);
          // Check if this is a new message (not already processed)
          const processedKey = `processed-${message.id}`;
          if (!localStorage.getItem(processedKey)) {
            this.messageSubject.next(message);
            localStorage.setItem(processedKey, 'true');
            console.log('[Shell] Received localStorage message (local):', message);
          }
        }
      } catch (e) {
        console.error('[Shell] Error processing storage message:', e);
      }
    });
  }

  private getStorageKey(source: string, messageId: string): string {
    return `${this.STORAGE_KEY_PREFIX}${source}-${messageId}`;
  }

  private generateMessageId(): string {
    const index = this.getNextMessageIndex();
    return `${Date.now()}-${index}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private getNextMessageIndex(): number {
    const currentIndex = parseInt(localStorage.getItem(this.MESSAGE_INDEX_KEY) || '0', 10);
    const nextIndex = currentIndex + 1;
    localStorage.setItem(this.MESSAGE_INDEX_KEY, nextIndex.toString());
    return nextIndex;
  }

  private triggerStorageEvent(key: string, newValue: string): void {
    // Create a custom event to simulate storage event for same window
    const event = new Event('localStorageChange');
    (event as any).key = key;
    (event as any).newValue = newValue;
    window.dispatchEvent(event);
  }

  private cleanupOldMessages(source: string): void {
    const keys = Object.keys(localStorage);
    const messageKeys = keys.filter(key => 
      key.startsWith(this.STORAGE_KEY_PREFIX + source)
    );

    // Keep only the last 20 messages
    if (messageKeys.length > 20) {
      const sortedKeys = messageKeys.sort().slice(0, messageKeys.length - 20);
      sortedKeys.forEach(key => {
        // Extract message ID from key (format: mfe-comm-shell-{messageId})
        const parts = key.split('-');
        const messageId = parts.slice(3).join('-'); // Get everything after 'mfe-comm-shell'
        localStorage.removeItem(key);
        localStorage.removeItem(`processed-${messageId}`);
      });
    }
  }
}

