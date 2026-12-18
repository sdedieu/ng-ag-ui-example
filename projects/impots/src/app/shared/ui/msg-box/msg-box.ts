import { afterRenderEffect, ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { MsgBoxService } from './msg-box.service';

@Component({
  selector: 'msg-box',
  template: `
    @if (msgBox.message(); as message) {
      <div id="overlay" style="display: block"></div>
      <div
        id="msgBox"
        role="alertdialog"
        aria-describedby="msgBoxHeader msgBoxContent alerte_close"
        (keydown.escape)="msgBox.close()"
      >
        <p id="msgBoxHeader" class="header">Informations</p>
        <div id="msgBoxContent" class="contenu" [innerHTML]="message"></div>
        <div class="msgBoxZoneBtn">
          <input #close id="alerte_close" type="button" value="Fermer" (click)="msgBox.close()" />
        </div>
      </div>
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MsgBox {
  protected readonly msgBox = inject(MsgBoxService);
  private readonly closeButton = viewChild<ElementRef<HTMLInputElement>>('close');

  constructor() {
    afterRenderEffect(() => this.closeButton()?.nativeElement.focus());
  }
}
