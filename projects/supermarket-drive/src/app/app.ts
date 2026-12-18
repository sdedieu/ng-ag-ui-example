import { ChangeDetectionStrategy, Component } from '@angular/core';
import { PageLayout } from './shared/components/page-layout';

@Component({
  selector: 'app-root',
  host: { class: 'block bg-stone-50 text-stone-900' },
  imports: [PageLayout],
  template: `<page-layout />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class App {}
