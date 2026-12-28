import { Component, ElementRef, ViewChild } from '@angular/core';
import { openChaix } from '../../core/ui-events';

/**
 * "Ask in one word": a question box under the first screen of the home page. What is typed or tapped here opens ChaiX with that question, so visitors
 * see at once that there is somebody to ask, and that one word is enough. The answers come from the same place as in the chat (config/chaix.knowledge.ts).
 */
@Component({ selector: 'app-ask-bar', templateUrl: './ask-bar.component.html', styleUrls: ['./ask-bar.component.scss'] })
export class AskBarComponent {
  @ViewChild('box') private box?: ElementRef<HTMLInputElement>;
  readonly words = ['3rd floor', 'Floor plan', 'Rent', 'Parking', 'Lift', 'Location', 'Ready when?'];

  ask(word?: string): void {
    const field = this.box?.nativeElement;
    const question = (word ?? field?.value ?? '').trim();
    if (!word && field) field.value = '';
    openChaix({ source: 'ask_bar', question: question || undefined });
  }
}
