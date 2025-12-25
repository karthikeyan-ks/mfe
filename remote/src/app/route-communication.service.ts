import { Injectable } from '@angular/core';
import { Router, ActivatedRoute, NavigationEnd } from '@angular/router';
import { Subject, Observable } from 'rxjs';
import { filter } from 'rxjs/operators';

export interface RouteMessage {
  type: string;
  payload?: any;
  source: string;
  timestamp?: string;
}

@Injectable({
  providedIn: 'root'
})
export class RouteCommunicationService {
  private messageSubject = new Subject<RouteMessage>();
  public messages$: Observable<RouteMessage> = this.messageSubject.asObservable();

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    // Listen to route changes and extract messages from query params
    this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe(() => {
      // Get root route query params (works from any child route)
      let rootRoute = this.route;
      while (rootRoute.firstChild) {
        rootRoute = rootRoute.firstChild;
      }
      rootRoute.queryParams.subscribe(params => {
        if (params['msgType'] && params['msgSource'] === 'shell') {
          // Message from shell
          const message: RouteMessage = {
            type: params['msgType'],
            payload: params['msgPayload'] ? this.parsePayload(params['msgPayload']) : undefined,
            source: 'shell',
            timestamp: params['msgTimestamp']
          };
          this.messageSubject.next(message);
        }
      });
    });
  }

  // Send message to shell via route parameters
  sendToShell(type: string, payload?: any): void {
    const queryParams: any = {
      msgType: type,
      msgSource: 'remote',
      msgTimestamp: new Date().toISOString()
    };

    if (payload) {
      queryParams.msgPayload = this.stringifyPayload(payload);
    }

    // Navigate to current route tree with new query params
    this.router.navigate([], {
      queryParams: queryParams,
      queryParamsHandling: 'merge',
      replaceUrl: true // Replace to avoid history pollution
    });
  }

  // Clear message parameters after reading
  clearMessage(): void {
    this.router.navigate([], {
      queryParams: {
        msgType: null,
        msgSource: null,
        msgPayload: null,
        msgTimestamp: null
      },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  }

  private stringifyPayload(payload: any): string {
    try {
      return encodeURIComponent(JSON.stringify(payload));
    } catch (e) {
      console.error('Error stringifying payload:', e);
      return '';
    }
  }

  private parsePayload(payloadString: string): any {
    try {
      return JSON.parse(decodeURIComponent(payloadString));
    } catch (e) {
      console.error('Error parsing payload:', e);
      return null;
    }
  }
}

