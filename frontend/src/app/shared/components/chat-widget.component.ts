import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatMessage, ChatService } from '../../services/chat.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-chat-widget', standalone: true, imports: [FormsModule],
  template: `
    <aside class="floating-chat" [class.is-open]="open()" aria-label="المحادثة الذكية">
      @if (open()) {
        <section class="widget-panel" aria-label="مساعد القراءة">
          <header class="widget-header"><span class="widget-bot-icon" aria-hidden="true">✧</span><span><strong>المحادثة الذكية</strong><small><i></i> مساعد القراءة</small></span><button type="button" class="widget-minimize" (click)="toggle()" aria-label="تصغير المحادثة">−</button><button type="button" class="widget-close" (click)="toggle()" aria-label="إغلاق المحادثة">×</button></header>
          <div class="widget-messages" aria-live="polite">
            @if (messages().length === 0) { <div class="widget-message assistant"><span class="message-avatar" aria-hidden="true">✧</span><p>مرحباً بك! أنا مساعدك الذكي. يمكنك سؤالي عن الكاتب عبد الحفيظ أو كتبه.</p></div><div class="widget-suggestions"><button type="button" (click)="ask('ما الكتب المتاحة؟')">ما الكتب المتاحة؟</button><button type="button" (click)="ask('أخبرني عن الكاتب')">أخبرني عن الكاتب</button><button type="button" (click)="ask('ما هي أفكارك؟')">ما هي أفكارك؟</button></div> }
            @for (message of messages(); track $index) { <div class="widget-message" [class.user]="message.role === 'user'"><span class="message-avatar" aria-hidden="true">{{ message.role === 'user' ? '◉' : '✧' }}</span><p>{{ message.content }}@if (message.sources?.length) { <small class="widget-sources">@for (source of message.sources; track source.bookTitle + source.pageNumber) { {{ source.bookTitle }}@if(source.pageNumber){ · ص. {{ source.pageNumber }}} }</small> }</p></div> }
            @if (loading()) { <div class="widget-message assistant"><span class="message-avatar" aria-hidden="true">✧</span><p class="widget-typing"><i></i><i></i><i></i></p></div> }
            @if (error()) { <p class="widget-error" role="alert">{{ error() }}</p> }
          </div>
          <form class="widget-composer" (ngSubmit)="send()"><label class="visually-hidden" for="widget-question">اكتب سؤالك</label><input id="widget-question" name="question" [(ngModel)]="draft" placeholder="اكتب سؤالك هنا..." [disabled]="loading()"/><button type="submit" [disabled]="loading() || !draft.trim()" aria-label="إرسال السؤال">➤</button></form>
          <small class="widget-disclaimer">الإجابات تعتمد على المصادر المتاحة.</small>
        </section>
      }
      <button type="button" class="chat-launcher" (click)="toggle()" [attr.aria-expanded]="open()" aria-label="افتح المحادثة الذكية"><span class="launcher-icon" aria-hidden="true">{{ open() ? '×' : '☏' }}</span><span class="launcher-label">{{ open() ? 'إغلاق' : 'اسأل المساعد' }}</span></button>
    </aside>
  `,
})
export class ChatWidgetComponent {
  protected readonly open = signal(false); protected readonly messages = signal<ChatMessage[]>([]); protected readonly loading = signal(false); protected readonly error = signal(''); protected draft = '';
  private readonly sessionId = this.getSessionId();
  constructor(private readonly chat: ChatService) { this.chat.history(this.sessionId).subscribe({ next: (history) => this.messages.set(history), error: () => undefined }); }
  protected toggle(): void { this.open.update((value) => !value); }
  protected ask(text: string): void { this.draft = text; this.send(); }
  protected send(): void {
    const text = this.draft.trim(); if (!text || this.loading()) return;
    this.draft = ''; this.error.set(''); this.messages.update((items) => [...items, { role: 'user', content: text }]); this.loading.set(true);
    this.chat.send(text, this.sessionId).pipe(finalize(() => this.loading.set(false))).subscribe({ next: (result) => this.messages.update((items) => [...items, { role: 'assistant', content: result.answer, sources: result.sources }]), error: (err: { error?: { message?: string } }) => this.error.set(err.error?.message ?? 'تعذر الاتصال بالمساعد حالياً.') });
  }
  private getSessionId(): string {
    if (typeof localStorage === 'undefined') return crypto.randomUUID();
    let id = localStorage.getItem('author-chat-session');
    if (!id) { id = crypto.randomUUID(); localStorage.setItem('author-chat-session', id); }
    return id;
  }
}
