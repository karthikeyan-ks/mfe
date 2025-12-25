# MFE Communication Setup

This setup enables communication between the Shell and Remote apps using `window.postMessage` API.

## How It Works

1. **MFECommunicationService**: A service in both apps that handles sending/receiving messages
2. **Message Format**: 
   ```typescript
   {
     type: string,
     payload?: any,
     source: 'shell' | 'remote'
   }
   ```

## Usage Example

### In Shell App:
```typescript
import { MFECommunicationService } from './mfe-communication.service';

constructor(private mfeComm: MFECommunicationService) {}

// Send message
this.mfeComm.sendMessage('MESSAGE_TYPE', { data: 'value' });

// Listen for messages
this.mfeComm.message$.subscribe(message => {
  console.log('Received:', message);
});
```

### In Remote App:
```typescript
import { MFECommunicationService } from '../../../mfe-communication.service';

constructor(private mfeComm: MFECommunicationService) {}

// Send message
this.mfeComm.sendMessage('MESSAGE_TYPE', { data: 'value' });

// Listen for messages
this.mfeComm.message$.subscribe(message => {
  console.log('Received:', message);
});
```

## Testing

1. Start both apps:
   - Shell: `cd run-time-integration/shell && npm start`
   - Remote: `cd run-time-integration/remote && npm start`

2. Navigate to shell app and go to `/dashboard`
3. Click the buttons to send messages between apps
4. Check browser console for message logs

