import { Component, OnInit, OnDestroy } from '@angular/core';
import { MessageService, AppMessage } from '../../../message.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private messageSubscription?: Subscription;
  receivedMessages: AppMessage[] = [];

  constructor(private messageService: MessageService) {
    console.log('Dashboard component is called...')
  }

  ngOnInit(): void {
    // Listen for messages from shell
    this.messageSubscription = this.messageService.messages$.subscribe(message => {
      console.log('[Remote] Received message:', message);
      this.receivedMessages.unshift(message); // Add to beginning of array
      // Keep only last 10 messages
      if (this.receivedMessages.length > 10) {
        this.receivedMessages = this.receivedMessages.slice(0, 10);
      }
    });

    // Send a message to shell when dashboard loads
    setTimeout(() => {
      this.messageService.sendToShell('DASHBOARD_READY', { message: 'Dashboard is loaded' });
    }, 500);
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  sendMessageToShell(): void {
    this.messageService.sendToShell('DASHBOARD_ACTION', { 
      action: 'dashboard_button_clicked', 
      timestamp: new Date().toISOString(),
      from: 'Remote Dashboard'
    });
  }
}
