import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouteCommunicationService, RouteMessage } from '../../../route-communication.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private messageSubscription?: Subscription;
  receivedMessages: RouteMessage[] = [];

  constructor(private routeCommService: RouteCommunicationService) {
    console.log('Dashboard component is called...')
  }

  ngOnInit(): void {
    // Listen for messages from shell via route params
    this.messageSubscription = this.routeCommService.messages$.subscribe(message => {
      console.log('[Remote] Received message via route:', message);
      this.receivedMessages.unshift(message);
      if (this.receivedMessages.length > 10) {
        this.receivedMessages = this.receivedMessages.slice(0, 10);
      }
      // Clear the message from URL after reading
      setTimeout(() => this.routeCommService.clearMessage(), 100);
    });
  }

  ngOnDestroy(): void {
    this.messageSubscription?.unsubscribe();
  }

  sendMessageToShell(): void {
    this.routeCommService.sendToShell('REMOTE_MESSAGE', {
      action: 'dashboard_button_clicked',
      timestamp: new Date().toISOString(),
      from: 'Remote Dashboard'
    });
  }
}
