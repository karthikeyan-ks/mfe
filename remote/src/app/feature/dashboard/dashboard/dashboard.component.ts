import { Component, OnInit, OnDestroy } from '@angular/core';
import { LocalStorageCommunicationService, StorageMessage } from '../../../localstorage-communication.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private messageSubscription?: Subscription;
  receivedMessages: StorageMessage[] = [];

  constructor(private storageCommService: LocalStorageCommunicationService) {
    console.log('Dashboard component is called...')
  }

  ngOnInit(): void {
    // Listen for messages from shell via localStorage
    this.messageSubscription = this.storageCommService.messages$.subscribe(message => {
      console.log('[Remote] Received localStorage message:', message);
      this.receivedMessages.unshift(message);
      // Keep only last 10 messages
      if (this.receivedMessages.length > 10) {
        this.receivedMessages = this.receivedMessages.slice(0, 10);
      }
    });

    // Send initial message when dashboard loads
    setTimeout(() => {
      this.storageCommService.sendToShell('DASHBOARD_READY', {
        message: 'Dashboard is loaded',
        timestamp: new Date().toISOString()
      });
    }, 500);
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  sendMessageToShell(): void {
    this.storageCommService.sendToShell('REMOTE_MESSAGE', {
      action: 'dashboard_button_clicked',
      timestamp: new Date().toISOString(),
      from: 'Remote Dashboard',
      data: {
        component: 'Dashboard',
        actionType: 'user_interaction',
        randomValue: Math.random()
      }
    });
  }
}
