import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { MFECommunicationService, MFEMessage } from '../../../mfe-communication.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private subscription?: Subscription;
  lastMessage?: MFEMessage;

  constructor(private mfeComm: MFECommunicationService) {
    console.log('Dashboard component is called...')
  }

  ngOnInit(): void {
    // Listen for messages from shell
    this.subscription = this.mfeComm.message$.subscribe((message: MFEMessage) => {
      console.log('Dashboard received message:', message);
      this.lastMessage = message;
    });

    // Send initial message to shell
    this.sendToShell();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  sendToShell(): void {
    this.mfeComm.sendMessage('DASHBOARD_MESSAGE', { 
      text: 'Hello from Dashboard!',
      timestamp: new Date().toISOString()
    });
  }
}
