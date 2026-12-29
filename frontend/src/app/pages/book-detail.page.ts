import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Book, BookService } from '../services/book.service';
import { signal } from '@angular/core';
import { DatePipe } from '@angular/common';

@Component({
  selector: 'app-book-detail-page',
  standalone: true,
  imports: [RouterLink, DatePipe],
  template: `
    <section class="page-wrap book-detail-page">
      <a class="text-link back-link" routerLink="/books"><span>→</span> عودة إلى المكتبة</a>
      <div class="detail-layout">
        <div class="detail-cover" aria-hidden="true"><div class="empty-book-art"><span></span><span></span><span></span></div></div>
        <div class="detail-copy">
          <span class="eyebrow">تفاصيل العمل</span>
          @if (loading()) { <h1 class="page-heading">جارٍ تحميل الكتاب...</h1> }
          @else if (book(); as item) { <h1 class="page-heading">{{ item.title }}</h1>@if(item.category){<p class="book-category">{{ item.category }}</p>}<p class="page-lead">{{ item.description }}</p>@if(item.publicationDate){<p class="detail-date">تاريخ النشر: {{ item.publicationDate | date:'longDate' }}</p>} @if(item.hasPdf){<a class="button-primary book-pdf-download" [href]="pdfUrl(item._id)" target="_blank" rel="noopener">قراءة / تنزيل نسخة PDF <span aria-hidden="true">↓</span></a>} }
          @else { <h1 class="page-heading">الكتاب غير متاح</h1><div class="notice">{{ error() || 'لم يُعثر على كتاب منشور بهذا المعرّف.' }}</div> }
          <a class="button-primary" routerLink="/books">استكشف المكتبة <span aria-hidden="true">←</span></a>
        </div>
      </div>
    </section>
  `,
})
export class BookDetailPage {
  protected readonly bookId = inject(ActivatedRoute).snapshot.paramMap.get('id') ?? '';
  protected readonly book = signal<Book | null>(null);
  protected readonly loading = signal(true);
  protected readonly error = signal('');
  protected pdfUrl(id: string): string { return this.service.pdfUrl(id); }
  constructor(private readonly service: BookService) { service.get(this.bookId).subscribe({ next: (result) => { this.book.set(result.data); this.loading.set(false); }, error: (err: { error?: { message?: string } }) => { this.error.set(err.error?.message ?? 'تعذر تحميل بيانات الكتاب من الخادم.'); this.loading.set(false); } }); }
}
