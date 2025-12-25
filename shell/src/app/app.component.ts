import { Component, OnInit, OnDestroy } from '@angular/core';
import { MessageService, AppMessage } from './message.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'shell';
  private messageSubscription?: Subscription;
  receivedMessages: AppMessage[] = [];

  constructor(private messageService: MessageService) {}

  ngOnInit(): void {
    // Listen for messages from remote
    this.messageSubscription = this.messageService.messages$.subscribe(message => {
      console.log('[Shell] Received message:', message);
      this.receivedMessages.unshift(message); // Add to beginning of array
      // Keep only last 10 messages
      if (this.receivedMessages.length > 10) {
        this.receivedMessages = this.receivedMessages.slice(0, 10);
      }
    });

    // Send a message to remote when shell loads
    setTimeout(() => {
      this.messageService.sendToRemote('SHELL_READY', { message: 'Shell application is ready' });
    }, 1000);
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  sendMessageToRemote(): void {
    this.messageService.sendToRemote('USER_ACTION', { 
      action: 'button_clicked', 
      timestamp: new Date().toISOString(),
      from: 'Shell'
    });
  }
}
