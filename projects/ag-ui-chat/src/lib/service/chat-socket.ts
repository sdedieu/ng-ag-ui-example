import { InjectionToken } from '@angular/core';
import { Socket } from 'socket.io-client';

// provided by provideChat().
export const CHAT_SOCKET = new InjectionToken<Socket>('CHAT_SOCKET');
