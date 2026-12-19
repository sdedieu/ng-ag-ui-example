import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ApiService, CHAT_SOCKET, ChatContextService, ChatStateService, ToolService } from 'ag-ui-chat';
import { App } from './app';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideRouter([]),
        // offline socket: no backend in unit tests
        { provide: CHAT_SOCKET, useValue: { connected: false, on: () => {}, emit: () => {} } },
        ApiService,
        ToolService,
        ChatStateService,
        ChatContextService,
      ],
    }).compileComponents();
  });

  it('renders the brand and the chat', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('nav')?.textContent).toContain('Cabas Drive');
    expect(element.querySelector('chat textarea')).toBeTruthy();
  });
});
