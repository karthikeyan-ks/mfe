import { Component, OnInit, OnDestroy } from '@angular/core';
import { BroadcastChannelService, BroadcastMessage } from './broadcast-channel.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'shell';
  private messageSubscription?: Subscription;
  receivedMessages: BroadcastMessage[] = [];

  constructor(private broadcastChannelService: BroadcastChannelService) {}

  ngOnInit(): void {
    // Listen for messages from remote via broadcast channel
    this.messageSubscription = this.broadcastChannelService.messages$.subscribe(message => {
      console.log('[Shell] Received broadcast message:', message);
      this.receivedMessages.unshift(message);
      // Keep only last 10 messages
      if (this.receivedMessages.length > 10) {
        this.receivedMessages = this.receivedMessages.slice(0, 10);
      }
    });

    // Send initial message when shell loads
    setTimeout(() => {
      this.broadcastChannelService.sendToRemote('SHELL_READY', {
        message: 'Shell application is ready',
        timestamp: new Date().toISOString()
      });
    }, 1000);
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  sendMessageToRemote(): void {
    this.broadcastChannelService.sendToRemote('SHELL_MESSAGE', {
      action: 'button_clicked',
      timestamp: new Date().toISOString(),
      from: 'Shell App',
      data: {
        user: 'Shell User',
        actionType: 'user_interaction',
        randomValue: Math.random(),
        channel: 'BroadcastChannel API'
      }
    });
  }
}
