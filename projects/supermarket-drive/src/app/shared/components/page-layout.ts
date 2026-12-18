import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Chat, ChatWorkingComponent } from 'ag-ui-chat';
import { NavBar } from './nav-bar';

@Component({
  selector: 'page-layout',
  host: { class: 'flex h-dvh flex-col overflow-hidden' },
  template: `
    <chat-working />
    <nav-bar />
    <div class="flex min-h-0 flex-1">
      <main class="min-w-0 flex-1 overflow-y-auto">
        <div class="mx-auto w-full max-w-6xl p-4">
          <router-outlet />
        </div>
      </main>
      <aside class="min-h-0 shrink-0 border-l border-stone-300 bg-stone-100" aria-label="Assistant de courses">
        <chat />
      </aside>
    </div>
  `,
  imports: [NavBar, RouterOutlet, Chat, ChatWorkingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageLayout {}
