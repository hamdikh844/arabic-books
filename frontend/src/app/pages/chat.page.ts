import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ChatService, ChatMessage } from '../services/chat.service';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-chat-page', standalone: true, imports: [FormsModule],
  template: `
    <section class="page-wrap chat-page">
      <header class="page-intro"><span class="eyebrow">المساعد الأدبي</span><h1 class="page-heading">اسأل، <em>واكتشف.</em></h1><p class="page-lead">اسأل عن الكاتب أو الكتب. سيعتمد المساعد على المصادر المتاحة، ويخبرك بوضوح إن لم يجد إجابة موثقة.</p></header>
      <div class="chat-layout">
        <aside class="chat-aside"><div class="assistant-badge">✳</div><h2>رفيق القراءة</h2><p>مساعد عربي يجيب من المواد الموثوقة المتاحة فقط.</p><div class="chat-source-note">عند تفعيل المكتبة المعرفية، ستظهر إحالات الكتاب والصفحة مع الإجابات.</div><button type="button" class="clear-chat" (click)="clearHistory()">مسح المحادثة</button></aside>
        <div class="chat-panel">
          <div class="chat-panel-head"><span class="online-dot"></span><span>المساعد الأدبي</span><small>الإجابات مرتبطة بالمصادر</small></div>
          <div class="chat-messages" aria-live="polite">
            @if (messages().length === 0) { <div class="chat-welcome"><span>مرحباً بك</span><p>ما الذي تود معرفته؟ ابدأ بسؤال أو اختر أحد المقترحات.</p><div class="suggestions"><button type="button" (click)="ask('ما الكتب المتاحة في المكتبة؟')">ما الكتب المتاحة في المكتبة؟</button><button type="button" (click)="ask('ما المصادر التي يعتمد عليها المساعد؟')">ما المصادر التي يعتمد عليها المساعد؟</button><button type="button" (click)="ask('أخبرني عن الكاتب عبد الحفيظ')">أخبرني عن الكاتب عبد الحفيظ</button></div></div> }
            @for (message of messages(); track $index) { <article class="message" [class.user-message]="message.role === 'user'"><span class="message-label">{{ message.role === 'user' ? 'أنت' : 'المساعد' }}</span><p>{{ message.content }}</p>@if (message.sources?.length) { <div class="source-list">المصادر: @for (source of message.sources; track source.bookTitle + source.pageNumber) { <span>{{ source.bookTitle }}@if (source.pageNumber) {، ص. {{ source.pageNumber }}}</span> }</div> }</article> }
            @if (loading()) { <div class="typing-indicator" aria-label="جارٍ إعداد الإجابة"><i></i><i></i><i></i></div> }
            @if (error()) { <p class="chat-error" role="alert">{{ error() }}</p> }
          </div>
          <form class="chat-composer" (ngSubmit)="send()"><label class="visually-hidden" for="chat-question">اكتب سؤالك</label><input id="chat-question" name="question" [(ngModel)]="draft" placeholder="اكتب سؤالك هنا..." [disabled]="loading()"/><button class="send-button" type="submit" [disabled]="loading() || !draft.trim()" aria-label="إرسال السؤال">إرسال <span aria-hidden="true">←</span></button></form>
          <small class="chat-disclaimer">قد لا تتوفر إجابة حتى تضاف مصادر موثوقة إلى قاعدة المعرفة.</small>
        </div>
      </div>
    </section>
  `,
})
export class ChatPage {
  protected readonly messages = signal<ChatMessage[]>([]);
  protected readonly loading = signal(false);
  protected readonly error = signal('');
  protected draft = '';
  private sessionId = localStorage.getItem('author-chat-session') ?? crypto.randomUUID();

  constructor(private readonly chatService: ChatService) { localStorage.setItem('author-chat-session', this.sessionId); this.loadHistory(); }

  protected ask(question: string): void { this.draft = question; this.send(); }
  protected send(): void {
    const text = this.draft.trim(); if (!text || this.loading()) return;
    this.error.set(''); this.messages.update((items) => [...items, { role: 'user', content: text }]); this.draft = ''; this.loading.set(true);
    this.chatService.send(text, this.sessionId).pipe(finalize(() => this.loading.set(false))).subscribe({
      next: (response) => this.messages.update((items) => [...items, { role: 'assistant', content: response.answer, sources: response.sources }]),
      error: (err: { error?: { message?: string } }) => this.error.set(err.error?.message ?? 'تعذر إرسال السؤال. تحقق من اتصال الخادم ثم حاول مجدداً.'),
    });
  }
  protected clearHistory(): void {
    this.chatService.clear(this.sessionId).subscribe({ next: () => { this.messages.set([]); this.error.set(''); }, error: () => this.error.set('تعذر مسح المحادثة الآن.') });
  }
  private loadHistory(): void { this.chatService.history(this.sessionId).subscribe({ next: (items) => this.messages.set(items), error: () => undefined }); }
}
