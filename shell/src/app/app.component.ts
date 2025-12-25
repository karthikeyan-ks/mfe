import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouteCommunicationService, RouteMessage } from './route-communication.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'shell';
  private messageSubscription?: Subscription;
  receivedMessages: RouteMessage[] = [];

  constructor(private routeCommService: RouteCommunicationService) {}

  ngOnInit(): void {
    // Listen for messages from remote via route params
    this.messageSubscription = this.routeCommService.messages$.subscribe(message => {
      console.log('[Shell] Received message via route:', message);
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

  sendMessageToRemote(): void {
    this.routeCommService.sendToRemote('SHELL_MESSAGE', {
      action: 'button_clicked',
      timestamp: new Date().toISOString(),
      from: 'Shell App'
    });
  }
}
