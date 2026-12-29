import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { LucideSearch } from '@lucide/angular';
import { Book, BookService } from '../services/book.service';

@Component({
  selector: 'app-books-page', standalone: true,
  imports: [FormsModule, RouterLink, LucideSearch],
  template: `
    <section class="page-wrap books-page">
      <header class="page-intro"><span class="eyebrow">المكتبة</span><h1 class="page-heading">لكل كتاب <em>حكايته.</em></h1><p class="page-lead">اكتشف الأعمال المنشورة وبياناتها الموثقة.</p></header>
      <div class="catalog-toolbar">
        <label class="catalog-search"><svg lucideSearch [size]="19"></svg><span class="visually-hidden">ابحث في الكتب</span><input type="search" [ngModel]="query()" (ngModelChange)="search($event)" placeholder="ابحث عن كتاب..." /></label>
        <label class="category-filter"><span class="visually-hidden">التصنيف</span><select [ngModel]="category()" (ngModelChange)="filterCategory($event)"><option value="">كل التصنيفات</option>@for (item of categories(); track item) { <option [value]="item">{{ item }}</option> }</select></label>
        <span class="catalog-result">{{ total() }} كتاب</span>
      </div>
      @if (loading()) { <p class="catalog-state">جارٍ تحميل الكتب...</p> }
      @else if (error()) { <div class="notice catalog-state" role="alert">{{ error() }} <button type="button" (click)="loadBooks()">إعادة المحاولة</button></div> }
      @else if (books().length) {
        <div class="book-grid">@for (book of books(); track book._id) {
          <a class="book-card" [routerLink]="['/books', book._id]"><div class="book-card-cover">@if (book.coverImage) { <img [src]="book.coverImage" [alt]="'غلاف ' + book.title" loading="lazy" /> } @else { <div class="cover-placeholder" aria-hidden="true"><span>ع</span><small>مساحة أدبية</small></div> }</div><div class="book-card-content">@if (book.category) { <span class="book-category">{{ book.category }}</span> }@if (book.hasPdf) { <span class="book-pdf-badge">نسخة PDF متاحة</span> }<h2>{{ book.title }}</h2><p>{{ book.description }}</p><span class="text-link">تفاصيل الكتاب <span>←</span></span></div></a>
        }</div>
        @if (pages() > 1) { <nav class="pagination-nav" aria-label="صفحات الكتب"><button type="button" (click)="changePage(page() - 1)" [disabled]="page() <= 1">السابق</button><span>صفحة {{ page() }} من {{ pages() }}</span><button type="button" (click)="changePage(page() + 1)" [disabled]="page() >= pages()">التالي</button></nav> }
      } @else { <div class="empty-catalog"><div class="empty-book-art" aria-hidden="true"><span></span><span></span><span></span></div><span class="eyebrow">{{ query() || category() ? 'لا توجد نتائج' : 'المكتبة قيد الإعداد' }}</span><h2>{{ query() || category() ? 'جرّب بحثاً آخر.' : 'نُحضّر الرفوف بعناية.' }}</h2><p>{{ query() || category() ? 'لم نعثر على كتب منشورة تطابق معايير البحث.' : 'ستظهر الكتب هنا بعد إضافتها من لوحة الإدارة والتحقق من بياناتها.' }}</p></div> }
      <div class="catalog-note"><span aria-hidden="true">✳</span> احتراماً للدقة، لا نعرض إلا الكتب التي أضافها مدير المنصة.</div>
    </section>
  `,
})
export class BooksPage {
  protected readonly query = signal(''); protected readonly category = signal(''); protected readonly books = signal<Book[]>([]); protected readonly categories = signal<string[]>([]);
  protected readonly total = signal(0); protected readonly page = signal(1); protected readonly pages = signal(0); protected readonly loading = signal(false); protected readonly error = signal('');
  private timer?: ReturnType<typeof setTimeout>;
  constructor(private readonly service: BookService, route: ActivatedRoute) {
    route.queryParamMap.subscribe((params) => {
      const search = params.get('search') ?? '';
      if (search !== this.query()) { this.query.set(search); this.page.set(1); }
      this.loadBooks();
    });
  }
  protected search(value: string): void { this.query.set(value); this.page.set(1); clearTimeout(this.timer); this.timer = setTimeout(() => this.loadBooks(), 250); }
  protected filterCategory(value: string): void { this.category.set(value); this.page.set(1); this.loadBooks(); }
  protected changePage(page: number): void { this.page.set(page); this.loadBooks(); }
  protected loadBooks(): void {
    this.loading.set(true); this.error.set('');
    this.service.list({ page: this.page(), limit: 9, search: this.query(), category: this.category() }).subscribe({
      next: (result) => { this.books.set(result.data); this.total.set(result.pagination.total); this.pages.set(result.pagination.pages); this.loading.set(false); this.categories.set([...new Set([...this.categories(), ...result.data.map((book) => book.category).filter((value): value is string => Boolean(value))])].sort()); },
      error: (err: { error?: { message?: string } }) => { this.loading.set(false); this.error.set(err.error?.message ?? 'تعذر الاتصال بالخادم لتحميل الكتب.'); },
    });
  }
}
