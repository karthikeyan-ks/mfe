import { Component, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';
import { MFECommunicationService, MFEMessage } from './mfe-communication.service';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss']
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'shell';
  private subscription?: Subscription;
  lastMessage?: MFEMessage;

  constructor(private mfeComm: MFECommunicationService) {}

  ngOnInit(): void {
    // Listen for messages from remote
    this.subscription = this.mfeComm.message$.subscribe((message: MFEMessage) => {
      console.log('Shell received message:', message);
      this.lastMessage = message;
    });

    // Send initial message to remote
    this.sendToRemote();
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  sendToRemote(): void {
    this.mfeComm.sendMessage('SHELL_MESSAGE', { 
      text: 'Hello from Shell!',
      timestamp: new Date().toISOString()
    });
  }
}
