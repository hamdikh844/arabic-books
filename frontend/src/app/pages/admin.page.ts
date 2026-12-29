import { Component, DestroyRef, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { forkJoin, interval, startWith, switchMap } from 'rxjs';
import { AdminService, AdminStats } from '../services/admin.service';
import { Book, BookService } from '../services/book.service';
import { AuthorService } from '../services/author.service';
import { SupportConversation, SupportService } from '../services/support.service';

interface AdminUser { _id: string; name: string; email: string; role: 'admin' | 'user'; createdAt: string }
interface KnowledgeItem { _id: string; content: string; bookId?: { title?: string }; pageNumber?: number }

@Component({ selector: 'app-admin-page', standalone: true, imports: [FormsModule, DatePipe], template: `
  <section class="admin-workspace">
    <header class="admin-hero">
      <div><span class="admin-kicker">مساحة العمل الخاصة</span><h1>مرحباً بك في <em>الإدارة.</em></h1><p>أدِر المكتبة والرسائل والقرّاء من مكان واحد.</p></div>
      <span class="admin-hero-mark" aria-hidden="true">ع</span>
    </header>

    @if (error()) { <div class="admin-alert error" role="alert"><span>!</span>{{ error() }}<button type="button" (click)="error.set('')" aria-label="إغلاق">×</button></div> }
    @if (notice()) { <div class="admin-alert success" role="status"><span>✓</span>{{ notice() }}<button type="button" (click)="notice.set('')" aria-label="إغلاق">×</button></div> }

    <div class="admin-overview">@for (item of statItems(); track item.label) { <article class="overview-card"><span class="overview-icon">{{ item.icon }}</span><div><small>{{ item.label }}</small><strong>{{ item.value }}</strong></div></article> }</div>
    <nav class="admin-section-nav" aria-label="أقسام لوحة الإدارة"><a href="#books">الكتب وملفات PDF</a><a href="#letters">الخطابات</a><a href="#messages">الرسائل والمستخدمون</a><a href="#knowledge">مصادر المعرفة</a><a href="#author">بيانات الكاتب</a></nav>

    <section id="books" class="admin-section">
      <header class="admin-section-heading"><div><span class="admin-kicker">المكتبة العامة</span><h2>الكتب وملفات PDF</h2><p>أضف بيانات الكتاب، ارفع نسخته، ثم انشره ليظهر في المكتبة العامة.</p></div><span class="section-count">{{ books().length }} كتاب</span></header>
      <div class="admin-book-layout">
        <section class="admin-surface book-create-surface"><div class="surface-title"><span class="surface-icon">＋</span><div><h3>إضافة كتاب جديد</h3><p>ابدأ ببيانات الكتاب؛ يمكنك إرفاق PDF بعد حفظه.</p></div></div>
          <form class="admin-form-grid" (ngSubmit)="addBook()">
            <label class="field-label field-full">عنوان الكتاب<input name="title" [(ngModel)]="newBook.title" required maxlength="200" placeholder="مثال: عنوان الكتاب" /></label>
            <label class="field-label">التصنيف<input name="category" [(ngModel)]="newBook.category" maxlength="100" placeholder="رواية، مقالات..." /></label>
            <label class="field-label">تاريخ النشر<input name="publicationDate" type="date" [(ngModel)]="newBook.publicationDate" /></label>
            <label class="field-label field-full">نبذة عن الكتاب<textarea name="description" [(ngModel)]="newBook.description" required maxlength="12000" rows="4" placeholder="اكتب وصفاً يساعد القرّاء على اكتشاف العمل"></textarea></label>
            <label class="publish-toggle field-full"><input type="checkbox" name="isPublished" [(ngModel)]="newBook.isPublished" /><span><strong>نشر الكتاب فوراً</strong><small>عند الإيقاف سيبقى الكتاب ظاهراً للإدارة فقط.</small></span></label>
            <button class="admin-primary field-full" type="submit" [disabled]="!newBook.title?.trim() || !newBook.description?.trim()">حفظ الكتاب <span>←</span></button>
          </form>
        </section>

        <section class="admin-surface pdf-surface"><div class="surface-title"><span class="surface-icon">⇧</span><div><h3>إرفاق نسخة PDF عامة</h3><p>ترفع النسخة الأصلية للقارئ لقراءتها أو تنزيلها.</p></div></div>
          <label class="field-label">اختر الكتاب<select name="selectedBook" [(ngModel)]="selectedBookId"><option value="">اختر كتاباً من المكتبة</option>@for (book of books(); track book._id) { <option [value]="book._id">{{ book.title }}</option> }</select></label>
          <label class="pdf-drop"><span class="pdf-drop-icon">PDF</span><strong>{{ publicPdfFile()?.name || 'اختر ملف الكتاب' }}</strong><small>PDF فقط · حتى 20 ميغابايت</small><input type="file" accept="application/pdf,.pdf" (change)="selectPublicPdf($event)" /></label>
          <button class="admin-primary full-button" type="button" (click)="uploadPublicPdf()" [disabled]="!selectedBookId || !publicPdfFile() || uploadingPdf()">{{ uploadingPdf() ? 'جارٍ الرفع...' : 'رفع نسخة PDF' }} <span>↑</span></button>
          <p class="surface-hint">بعد الرفع، اضغط «نشر» في قائمة الكتب لإظهار الكتاب وملفه للجميع.</p>
        </section>

        <section class="admin-surface library-surface"><div class="surface-title"><span class="surface-icon">▤</span><div><h3>إدارة رفوف المكتبة</h3><p>حالة النشر وملف PDF والرابط العام لكل كتاب.</p></div></div>
          @if (books().length) { <div class="admin-book-list">@for (book of books(); track book._id) {
            <article class="admin-book-row"><div class="admin-book-cover">{{ book.title.slice(0, 1) }}</div><div class="admin-book-info"><strong>{{ book.title }}</strong><small>{{ book.category || 'بلا تصنيف' }} <span>·</span> {{ book.hasPdf ? 'PDF مرفق' : 'لم يرفق PDF' }}</small><div class="book-status" [class.published]="book.isPublished"><i></i>{{ book.isPublished ? 'منشور للعامة' : 'مسودة خاصة' }}</div></div><div class="admin-book-actions"><button type="button" class="mini-action" (click)="togglePublished(book)" [class.make-public]="!book.isPublished">{{ book.isPublished ? 'إلغاء النشر' : 'نشر' }}</button>@if (book.hasPdf && book.isPublished) { <a class="mini-action pdf-link" [href]="bookService.pdfUrl(book._id)" target="_blank" rel="noopener">عرض PDF ↗</a> }<button type="button" class="mini-action delete-action" (click)="deleteBook(book._id)">حذف</button></div></article>
          }</div> } @else { <div class="empty-admin-state"><span>▤</span><strong>رفوف المكتبة فارغة</strong><small>أضف أول كتاب من النموذج أعلاه.</small></div> }
        </section>
      </div>
    </section>

    <section id="letters" class="admin-section">
      <header class="admin-section-heading"><div><span class="admin-kicker">محرر المستندات</span><h2>كتابة خطاب رسمي</h2><p>اكتب الخطاب هنا ثم صدّره إلى PDF من نافذة الطباعة.</p></div><span class="letter-section-icon">✎</span></header>
      <div class="letter-workspace">
        <section class="admin-surface letter-editor"><div class="surface-title"><span class="surface-icon">✎</span><div><h3>تفاصيل الخطاب</h3><p>يدعم محرر الطباعة العربية واتجاه الكتابة من اليمين إلى اليسار.</p></div></div>
          <div class="letter-fields"><label class="field-label">عنوان الخطاب<input name="letterTitle" [(ngModel)]="letter.title" placeholder="خطاب رسمي" /></label><label class="field-label">إلى<input name="letterRecipient" [(ngModel)]="letter.recipient" placeholder="اسم الجهة أو الشخص" /></label><label class="field-label">التاريخ<input name="letterDate" type="date" [(ngModel)]="letter.date" /></label><label class="field-label">نص الخطاب<textarea name="letterBody" [(ngModel)]="letter.body" rows="9" placeholder="اكتب نص الخطاب هنا..."></textarea></label></div>
          <div class="letter-toolbar"><span>تجهيز للطباعة والتصدير</span><button class="admin-primary" type="button" (click)="exportLetter()" [disabled]="!letter.body.trim()">تصدير / حفظ PDF <span>↓</span></button></div>
        </section>
        <aside class="letter-preview"><div class="preview-top"><span>معاينة</span><span class="preview-dot"></span></div><div class="preview-paper" dir="rtl"><div class="preview-meta"><strong>{{ letter.recipient || 'إلى من يهمه الأمر' }}</strong><span>{{ letter.date }}</span></div><h3>{{ letter.title || 'عنوان الخطاب' }}</h3><p>{{ letter.body || 'ستظهر معاينة الخطاب هنا أثناء الكتابة. أضف النص في المحرر ثم اختر تصدير PDF.' }}</p><div class="preview-signature">وتفضلوا بقبول فائق الاحترام،<br /><strong>عبد الحفيظ</strong></div></div><small>عند اختيار «طباعة»، اختر «حفظ بتنسيق PDF» كوجهة.</small></aside>
      </div>
    </section>

    <section id="messages" class="admin-section">
      <header class="admin-section-heading"><div><span class="admin-kicker">التواصل المباشر</span><h2>رسائل القرّاء</h2><p>اختر أي مستخدم لمحادثة خاصة، أو أرسل إعلاناً إلى مجموعة أو إلى كل القرّاء.</p></div><span class="section-count">{{ readerCount() }} قارئ</span></header>
      <div class="messenger-layout">
        <aside class="messenger-sidebar"><div class="messenger-sidebar-head"><div><strong>دليل المستخدمين</strong><small>كل الحسابات المسجلة</small></div><span class="online-count"><i></i>{{ readerCount() }}</span></div>
          <label class="user-search"><span>⌕</span><input name="userSearch" [(ngModel)]="userSearch" placeholder="ابحث بالاسم أو البريد" /></label>
          <div class="recipient-toolbar"><span>{{ selectedRecipientIds().length }} محدد للإرسال الجماعي</span><button type="button" (click)="selectAllReaders()">تحديد القرّاء</button><button type="button" (click)="clearRecipients()">مسح</button></div>
          <div class="messenger-user-list">@for (user of visibleUsers(); track user._id) {
            <article class="messenger-user" [class.active]="selectedUserId() === user._id" [class.admin-user]="user.role === 'admin'">
              <button type="button" class="user-open" (click)="openConversation(user)" [disabled]="user.role === 'admin'"><span class="user-avatar">{{ user.name.slice(0, 1) }}</span><span class="user-summary"><strong>{{ user.name }}</strong><small>{{ latestMessage(user._id) || user.email }}</small><span class="user-role" [class.admin-role]="user.role === 'admin'">{{ user.role === 'admin' ? 'مدير' : 'قارئ' }}</span></span><span class="user-time">{{ user.createdAt | date:'shortDate' }}</span></button>
              @if (user.role === 'user') { <label class="recipient-check"><input type="checkbox" [checked]="isRecipientSelected(user._id)" (change)="toggleRecipient(user._id, $event)" [attr.aria-label]="'اختيار ' + user.name + ' للإرسال الجماعي'" /></label> }
              <select class="user-role-select" [value]="user.role" (click)="$event.stopPropagation()" (change)="setRole(user._id, $event)" [attr.aria-label]="'صلاحية ' + user.name"><option value="user">قارئ</option><option value="admin">مدير</option></select>
            </article>
          } @empty { <div class="empty-inbox">لا توجد حسابات تطابق البحث.</div> }</div>
        </aside>

        <section class="messenger-main">
          @if (activeUser(); as user) {
            <header class="conversation-head"><span class="user-avatar large">{{ user.name.slice(0, 1) }}</span><div><strong>{{ user.name }}</strong><small>{{ user.email }} <span>·</span> محادثة خاصة</small></div><span class="secure-label">رسائل محفوظة</span></header>
            <div class="conversation-messages" #conversationScroller>
              <div class="conversation-day">بداية المحادثة مع {{ user.name }}</div>
              @for (message of activeConversation()?.messages ?? []; track message._id) {
                <article class="chat-bubble-row" [class.sent-by-admin]="message.senderRole === 'admin'"><span class="bubble-avatar">{{ message.senderRole === 'admin' ? 'ع' : user.name.slice(0, 1) }}</span><div class="chat-bubble"><small>{{ message.senderRole === 'admin' ? 'أنت · الإدارة' : user.name }}</small><p>{{ message.content }}</p><time>{{ message.createdAt | date:'short' }}</time></div></article>
              } @empty { <div class="conversation-empty"><span>✉</span><strong>ابدأ الحديث مع {{ user.name }}</strong><small>أرسل رداً خاصاً، وستصل رسالتك إلى صندوق رسائل المستخدم.</small></div> }
            </div>
            <form class="messenger-composer" (ngSubmit)="sendPrivateMessage()"><textarea name="privateMessage" [(ngModel)]="privateDraft" rows="2" maxlength="4000" placeholder="اكتب رسالة خاصة..." (keydown.control.enter)="sendPrivateMessage()" (keydown.meta.enter)="sendPrivateMessage()"></textarea><div><small>Ctrl + Enter للإرسال · Enter لسطر جديد</small><button type="submit" [disabled]="!privateDraft.trim() || sendingMessage()">{{ sendingMessage() ? 'جارٍ الإرسال...' : 'إرسال' }} <span>➤</span></button></div></form>
          } @else {
            <div class="conversation-placeholder"><span class="placeholder-illustration">✉</span><h3>مساحة الحوار</h3><p>اختر قارئاً من القائمة على اليسار لفتح محادثة خاصة.<br />أو استخدم بطاقة الرسالة الجماعية أدناه.</p></div>
          }
        </section>

        <section class="admin-surface broadcast-card"><div class="surface-title"><span class="surface-icon broadcast-icon">↗</span><div><h3>رسالة جماعية</h3><p>أرسل إعلاناً للمستخدمين المحددين أو لكل القرّاء المسجلين.</p></div></div>
          <div class="broadcast-audience"><span class="audience-icon">◎</span><div><strong>{{ selectedRecipientIds().length ? selectedRecipientIds().length + ' قارئ محدد' : 'كل القرّاء' }}</strong><small>{{ selectedRecipientIds().length ? 'ستُرسل الرسالة إلى الحسابات التي اخترتها من القائمة.' : 'اترك القائمة دون تحديد لإرسالها لجميع الحسابات ذات دور قارئ.' }}</small></div><button type="button" (click)="selectAllReaders()">اختيار الكل</button></div>
          <form (ngSubmit)="sendBroadcast()"><label class="field-label visually-hidden" for="broadcast-message">نص الرسالة الجماعية</label><textarea id="broadcast-message" name="broadcastMessage" [(ngModel)]="broadcastDraft" rows="4" maxlength="4000" placeholder="اكتب إعلاناً أو رسالة إلى القرّاء..."></textarea><div class="broadcast-footer"><small>تظهر الرسالة في محادثة كل مستلم مع الإدارة.</small><button class="admin-primary" type="submit" [disabled]="!broadcastDraft.trim() || sendingBroadcast()">{{ sendingBroadcast() ? 'جارٍ الإرسال...' : 'إرسال الرسالة' }} <span>↗</span></button></div></form>
        </section>
      </div>
    </section>

    <section id="knowledge" class="admin-section">
      <header class="admin-section-heading"><div><span class="admin-kicker">المساعد الذكي</span><h2>مصادر المعرفة</h2><p>فهرس نسخة PDF كنصوص مساعدة للبحث والمحادثة الذكية. هذا مختلف عن نشر نسخة PDF العامة.</p></div></header>
      <div class="admin-knowledge-layout"><section class="admin-surface"><div class="surface-title"><span class="surface-icon">⌕</span><div><h3>فهرسة كتاب للمساعد</h3><p>ارفع PDF نصياً ليستخرج الخادم محتواه إلى مقاطع معرفة.</p></div></div><label class="field-label">الكتاب<select name="knowledgeBook" [(ngModel)]="selectedBookId"><option value="">اختر كتاباً</option>@for (book of books(); track book._id) { <option [value]="book._id">{{ book.title }}</option> }</select></label><label class="field-label">ملف PDF للفهرسة<input class="file-input" type="file" accept="application/pdf,.pdf" (change)="selectKnowledgeFile($event)" /></label><p class="selected-file">{{ knowledgePdfFile()?.name || 'لم يتم اختيار ملف' }}</p><button class="admin-secondary" type="button" (click)="uploadKnowledgePdf()" [disabled]="!knowledgePdfFile() || !selectedBookId">رفع وفهرسة الملف</button></section>
        <section class="admin-surface"><div class="surface-title"><span class="surface-icon">✧</span><div><h3>المقاطع المفهرسة</h3><p>{{ knowledge().length }} مقطع معروض</p></div></div>@if (knowledge().length) { <div class="knowledge-list">@for (item of knowledge(); track item._id) { <article><div><strong>{{ item.bookId?.title || 'كتاب' }} <small>{{ item.pageNumber ? '· صفحة ' + item.pageNumber : '' }}</small></strong><p>{{ item.content.slice(0, 200) }}…</p></div><button type="button" class="mini-action delete-action" (click)="deleteKnowledge(item._id)">حذف</button></article> }</div> } @else { <div class="empty-admin-state compact"><span>✧</span><strong>لا توجد مصادر مفهرسة بعد</strong></div> }</section></div>
    </section>

    <section id="author" class="admin-section">
      <header class="admin-section-heading"><div><span class="admin-kicker">المعلومات العامة</span><h2>بيانات الكاتب</h2><p>حدّث النبذة التي تظهر للزوار في صفحة «عن الكاتب».</p></div></header>
      <section class="admin-surface author-settings"><div class="surface-title"><span class="surface-icon">ع</span><div><h3>الاسم والسيرة</h3><p>استخدم المعلومات المعتمدة والموثقة فقط.</p></div></div><form class="author-settings-form" (ngSubmit)="saveAuthor()"><label class="field-label">اسم الكاتب<input name="authorName" [(ngModel)]="author.name" required maxlength="120" /></label><label class="field-label">السيرة الذاتية<textarea name="authorBiography" [(ngModel)]="author.biography" rows="5" maxlength="12000"></textarea></label><button class="admin-secondary" type="submit" [disabled]="!author.name.trim()">حفظ بيانات الكاتب</button></form></section>
    </section>
  </section>
` })
export class AdminPage {
  protected readonly stats = signal<AdminStats>({ users: 0, books: 0, conversations: 0, knowledgeChunks: 0 });
  protected readonly books = signal<Book[]>([]);
  protected readonly users = signal<AdminUser[]>([]);
  protected readonly knowledge = signal<KnowledgeItem[]>([]);
  protected readonly supportConversations = signal<SupportConversation[]>([]);
  protected readonly selectedUserId = signal('');
  protected readonly activeConversation = signal<SupportConversation | null>(null);
  protected readonly selectedRecipientIds = signal<string[]>([]);
  protected readonly error = signal('');
  protected readonly notice = signal('');
  protected readonly publicPdfFile = signal<File | null>(null);
  protected readonly knowledgePdfFile = signal<File | null>(null);
  protected readonly uploadingPdf = signal(false);
  protected readonly sendingMessage = signal(false);
  protected readonly sendingBroadcast = signal(false);
  protected readonly statItems = signal<{ label: string; value: number; icon: string }[]>([]);
  protected newBook: Partial<Book> = { title: '', description: '', category: '', isPublished: true };
  protected author = { name: '', biography: '', achievements: [] as string[], socialLinks: [] as { label: string; url: string }[] };
  protected selectedBookId = '';
  protected userSearch = '';
  protected privateDraft = '';
  protected broadcastDraft = '';
  protected letter = { title: 'خطاب رسمي', recipient: '', date: new Date().toISOString().slice(0, 10), body: '' };
  private pendingConversationUserId = '';

  constructor(
    private readonly admin: AdminService,
    protected readonly bookService: BookService,
    private readonly authors: AuthorService,
    private readonly support: SupportService,
    private readonly destroyRef: DestroyRef,
    private readonly route: ActivatedRoute,
  ) {
    this.route.queryParamMap.subscribe((params) => { this.pendingConversationUserId = params.get('userId') ?? ''; this.openPendingConversation(); });
    this.loadBaseData();
    this.authors.get().subscribe({ next: (response) => { if (response.data) this.author = { ...this.author, ...response.data }; } });
    this.watchSupport();
  }

  protected readerCount(): number { return this.users().filter((user) => user.role === 'user').length; }
  protected visibleUsers(): AdminUser[] {
    const query = this.userSearch.trim().toLowerCase();
    return this.users().filter((user) => !query || user.name.toLowerCase().includes(query) || user.email.toLowerCase().includes(query));
  }
  protected activeUser(): AdminUser | null { return this.users().find((user) => user._id === this.selectedUserId()) ?? null; }
  protected latestMessage(userId: string): string {
    const conversation = this.supportConversations().find((item) => this.conversationUserId(item) === userId);
    return conversation?.messages.at(-1)?.content ?? '';
  }
  protected isRecipientSelected(id: string): boolean { return this.selectedRecipientIds().includes(id); }
  protected toggleRecipient(id: string, event: Event): void {
    const checked = (event.target as HTMLInputElement).checked;
    this.selectedRecipientIds.update((ids) => checked ? [...new Set([...ids, id])] : ids.filter((item) => item !== id));
  }
  protected selectAllReaders(): void { this.selectedRecipientIds.set(this.users().filter((user) => user.role === 'user').map((user) => user._id)); }
  protected clearRecipients(): void { this.selectedRecipientIds.set([]); }

  protected addBook(): void {
    const input = { ...this.newBook, publicationDate: this.newBook.publicationDate || undefined };
    this.bookService.create(input).subscribe({
      next: (response) => {
        this.books.update((items) => [response.data, ...items]);
        this.selectedBookId = response.data._id;
        this.newBook = { title: '', description: '', category: '', isPublished: true };
        this.notice.set('تم حفظ الكتاب. يمكنك الآن إرفاق ملف PDF من البطاقة المجاورة.');
      },
      error: (error) => this.fail(error),
    });
  }

  protected togglePublished(book: Book): void {
    this.bookService.update(book._id, { isPublished: !book.isPublished }).subscribe({
      next: (response) => {
        this.books.update((items) => items.map((item) => item._id === book._id ? { ...item, ...response.data } : item));
        this.notice.set(response.data.isPublished ? 'أصبح الكتاب منشوراً في المكتبة العامة.' : 'أصبح الكتاب مسودة خاصة ولم يعد رابط PDF متاحاً للعامة.');
      },
      error: (error) => this.fail(error),
    });
  }

  protected selectPublicPdf(event: Event): void { this.publicPdfFile.set((event.target as HTMLInputElement).files?.[0] ?? null); }
  protected uploadPublicPdf(): void {
    const file = this.publicPdfFile();
    const id = this.selectedBookId;
    if (!file || !id) return;
    this.uploadingPdf.set(true);
    this.bookService.uploadPdf(id, file).subscribe({
      next: (response) => {
        this.books.update((items) => items.map((book) => book._id === id ? { ...book, hasPdf: true, pdfOriginalName: response.data.pdfOriginalName } : book));
        this.publicPdfFile.set(null);
        this.uploadingPdf.set(false);
        this.notice.set('تم رفع ملف PDF. انشر الكتاب ليظهر رابط القراءة والتنزيل للزوار.');
      },
      error: (error) => { this.uploadingPdf.set(false); this.fail(error); },
    });
  }

  protected deleteBook(id: string): void {
    if (!confirm('هل تريد حذف الكتاب؟')) return;
    this.bookService.delete(id).subscribe({ next: () => { this.books.update((items) => items.filter((book) => book._id !== id)); this.notice.set('تم حذف الكتاب.'); }, error: (error) => this.fail(error) });
  }
  protected selectKnowledgeFile(event: Event): void { this.knowledgePdfFile.set((event.target as HTMLInputElement).files?.[0] ?? null); }
  protected uploadKnowledgePdf(): void {
    const file = this.knowledgePdfFile();
    if (!file || !this.selectedBookId) return;
    this.admin.uploadPdf(file, this.selectedBookId).subscribe({ next: () => { this.knowledgePdfFile.set(null); this.notice.set('تم استخراج النص وفهرسته لمصادر المحادثة الذكية.'); this.loadKnowledge(); }, error: (error) => this.fail(error) });
  }
  protected deleteKnowledge(id: string): void { this.admin.deleteKnowledge(id).subscribe({ next: () => { this.knowledge.update((items) => items.filter((item) => item._id !== id)); this.notice.set('تم حذف المقطع المفهرس.'); }, error: (error) => this.fail(error) }); }
  protected saveAuthor(): void { this.authors.update(this.author).subscribe({ next: () => this.notice.set('تم حفظ معلومات الكاتب.'), error: (error) => this.fail(error) }); }
  protected setRole(id: string, event: Event): void {
    const role = (event.target as HTMLSelectElement).value as 'admin' | 'user';
    this.admin.setRole(id, role).subscribe({ next: () => { this.users.update((items) => items.map((user) => user._id === id ? { ...user, role } : user)); this.notice.set('تم تحديث صلاحية المستخدم.'); }, error: (error) => this.fail(error) });
  }

  protected openConversation(user: AdminUser): void {
    if (user.role !== 'user') return;
    this.selectedUserId.set(user._id);
    this.privateDraft = '';
    this.support.get(user._id).subscribe({ next: (response) => this.activeConversation.set(response.data), error: (error) => this.fail(error) });
  }
  protected sendPrivateMessage(): void {
    const userId = this.selectedUserId();
    const content = this.privateDraft.trim();
    if (!userId || !content || this.sendingMessage()) return;
    this.sendingMessage.set(true);
    this.support.reply(userId, content).subscribe({
      next: (response) => { this.activeConversation.set(response.data); this.privateDraft = ''; this.sendingMessage.set(false); this.refreshConversations(); },
      error: (error) => { this.sendingMessage.set(false); this.fail(error); },
    });
  }
  protected sendBroadcast(): void {
    const content = this.broadcastDraft.trim();
    if (!content || this.sendingBroadcast()) return;
    this.sendingBroadcast.set(true);
    this.support.broadcast(content, this.selectedRecipientIds()).subscribe({
      next: (response) => { this.broadcastDraft = ''; this.sendingBroadcast.set(false); this.notice.set(`تم إرسال الرسالة إلى ${response.data.sent} قارئاً.`); this.refreshConversations(); },
      error: (error) => { this.sendingBroadcast.set(false); this.fail(error); },
    });
  }

  protected exportLetter(): void {
    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) { this.failMessage('يرجى السماح بالنوافذ المنبثقة لتصدير الخطاب.'); return; }
    const escape = (value: string) => value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character);
    printWindow.document.write(`<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>${escape(this.letter.title)}</title><style>body{font-family:Tahoma,Arial,sans-serif;color:#17251f;max-width:760px;margin:70px auto;padding:0 40px;line-height:2.1}header{display:flex;justify-content:space-between;border-bottom:2px solid #285c51;padding-bottom:18px;margin-bottom:42px}h1{text-align:center;font-size:24px;margin:0 0 38px}p{white-space:pre-wrap;font-size:17px;min-height:280px}.sign{margin-top:50px}@media print{body{margin:24mm auto}}</style></head><body><header><strong>${escape(this.letter.recipient || 'إلى من يهمه الأمر')}</strong><time>${escape(this.letter.date)}</time></header><h1>${escape(this.letter.title)}</h1><p>${escape(this.letter.body)}</p><div class="sign">وتفضلوا بقبول فائق الاحترام،<br>عبد الحفيظ</div><script>window.onload=()=>window.print()<\/script></body></html>`);
    printWindow.document.close();
  }

  private loadBaseData(): void {
    this.admin.statistics().subscribe({ next: (response) => { const data = response.data; this.stats.set(data); this.statItems.set([{ label: 'المستخدمون', value: data.users, icon: '◎' }, { label: 'الكتب', value: data.books, icon: '▤' }, { label: 'محادثات الذكاء', value: data.conversations, icon: '✉' }, { label: 'مقاطع المعرفة', value: data.knowledgeChunks, icon: '✧' }]); }, error: (error) => this.fail(error) });
    this.admin.books().subscribe({ next: (response) => { this.books.set(response.data); if (!this.selectedBookId && response.data.length) this.selectedBookId = response.data[0]._id; }, error: (error) => this.fail(error) });
    this.admin.users().subscribe({ next: (response) => { this.users.set(response.data as AdminUser[]); this.openPendingConversation(); }, error: (error) => this.fail(error) });
    this.loadKnowledge();
  }
  private loadKnowledge(): void { this.admin.knowledge().subscribe({ next: (response) => this.knowledge.set(response.data as KnowledgeItem[]), error: (error) => this.fail(error) }); }
  private watchSupport(): void {
    interval(5000).pipe(startWith(0), switchMap(() => forkJoin({ conversations: this.support.conversations(), users: this.admin.users() })), takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (response) => {
        this.supportConversations.set(response.conversations.data);
        this.users.set(response.users.data as AdminUser[]);
        const userId = this.selectedUserId();
        if (userId) this.support.get(userId).subscribe({ next: (thread) => this.activeConversation.set(thread.data) });
      },
      error: (error) => this.fail(error),
    });
  }
  private refreshConversations(): void { this.support.conversations().subscribe({ next: (response) => this.supportConversations.set(response.data), error: (error) => this.fail(error) }); }
  private openPendingConversation(): void {
    if (!this.pendingConversationUserId) return;
    const user = this.users().find((item) => item._id === this.pendingConversationUserId && item.role === 'user');
    if (!user) return;
    this.pendingConversationUserId = '';
    this.openConversation(user);
    window.setTimeout(() => document.getElementById('messages')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 150);
  }
  private conversationUserId(conversation: SupportConversation): string { return typeof conversation.userId === 'string' ? conversation.userId : conversation.userId._id; }
  private fail(error: { error?: { message?: string } }): void { this.failMessage(error.error?.message ?? 'تعذر تحميل البيانات. تأكد من اتصال الخادم ثم أعد المحاولة.'); }
  private failMessage(message: string): void { this.error.set(message); this.notice.set(''); }
}
