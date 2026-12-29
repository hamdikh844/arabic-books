import { Component, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideArrowLeft, LucideBookOpenText, LucideShieldCheck, LucideSparkles, LucideStar } from '@lucide/angular';
import { Book, BookService } from '../services/book.service';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [RouterLink, LucideArrowLeft, LucideBookOpenText, LucideShieldCheck, LucideSparkles, LucideStar],
  template: `
    <section class="literary-hero">
      <div class="hero-ornament ornament-right" aria-hidden="true">✳</div><div class="hero-ornament ornament-left" aria-hidden="true">❧</div>
      <div class="hero-inner page-wrap">
        <div class="author-portrait-placeholder" role="img" aria-label="مكان مخصص للصورة الرسمية للكاتب">
          <div class="portrait-frame"><span class="portrait-monogram">ع</span><span class="portrait-caption">الصورة الرسمية<br>تُضاف بعد اعتمادها</span></div>
          <span class="portrait-side-note">منصة أدبية مستقلة</span>
        </div>
        <div class="hero-copy">
          <span class="hero-kicker">منصة الكاتب العربي</span>
          <h1>عبد الحفيظ</h1>
          <p class="hero-motto">أدبٌ يضيء الفكر… ويثري الروح</p>
          <p class="hero-description">مساحة للتعرّف على الكاتب وأعماله المنشورة، واكتشاف كتبه، والتفاعل مع محتواها عبر مساعد أدبي ذكي.</p>
          <a class="hero-button" routerLink="/about">اكتشف المزيد <svg lucideArrowLeft [size]="18"></svg></a>
          <div class="hero-dots" aria-label="الشريحة الأولى من واحدة"><i class="selected"></i><i></i><i></i></div>
        </div>
        <div class="hero-still-life" aria-hidden="true">
          <div class="calligraphy-watermark">اقرأ<br>واكتب</div><div class="quill"><span></span></div>
          <div class="inkwell"></div><div class="still-book book-one"></div><div class="still-book book-two"></div><div class="still-book book-three"></div>
          <span class="still-leaf leaf-a">❧</span><span class="still-leaf leaf-b">❧</span>
        </div>
      </div>
    </section>

    <section class="featured-section page-wrap" aria-labelledby="featured-heading">
      <div class="shelf-heading"><span></span><h2 id="featured-heading">أبرز الكتب</h2><span></span></div>
      @if (loading()) { <div class="shelf-empty"><span class="shelf-loader"></span><p>جارٍ تحميل الكتب المنشورة...</p></div> }
      @else if (books().length) {
        <div class="book-shelf">@for (book of books(); track book._id) {
          <article class="shelf-card"><a class="shelf-cover" [routerLink]="['/books', book._id]">@if(book.coverImage){<img [src]="book.coverImage" [alt]="'غلاف ' + book.title" loading="lazy"/>}@else{<span class="cover-letter" aria-hidden="true">ع</span><small>غلاف الكتاب</small>}</a><h3>{{ book.title }}</h3><p>{{ book.description }}</p><a class="read-more" [routerLink]="['/books', book._id]">اكتشف الكتاب <svg lucideBookOpenText [size]="15"></svg></a></article>
        }</div>
      } @else {
        <div class="shelf-empty"><span class="empty-shelf-icon"><svg lucideBookOpenText [size]="27"></svg></span><h3>{{ loadError() ? 'تعذر تحميل المكتبة' : 'رفوف المكتبة قيد الإعداد' }}</h3><p>{{ loadError() || 'ستظهر هنا الكتب المنشورة بعد إضافتها من لوحة الإدارة والتحقق من بياناتها.' }}</p><a class="read-more" routerLink="/books">زيارة المكتبة <svg lucideArrowLeft [size]="15"></svg></a></div>
      }
    </section>

    <section class="trust-strip" aria-label="مميزات المنصة"><div class="trust-inner page-wrap">
      <div class="trust-item"><svg lucideShieldCheck [size]="30"></svg><span><strong>أمان وخصوصية</strong><small>بياناتك في أمان تام</small></span></div>
      <div class="trust-separator"></div>
      <div class="trust-item"><svg lucideSparkles [size]="29"></svg><span><strong>محادثة ذكية</strong><small>أجوبة دقيقة من كتب الكاتب</small></span></div>
      <div class="trust-separator"></div>
      <div class="trust-item"><svg lucideBookOpenText [size]="30"></svg><span><strong>مكتبة شاملة</strong><small>الأعمال المنشورة والموثقة</small></span></div>
      <div class="trust-separator"></div>
      <div class="trust-item"><svg lucideStar [size]="30"></svg><span><strong>محتوى موثوق</strong><small>معلومات مراجعة ومعتمدة</small></span></div>
    </div></section>

    <section class="home-about page-wrap"><div><span class="eyebrow">اكتشف المنصة</span><h2 class="section-heading">القراءة رحلة،<br><em>وهنا تبدأ.</em></h2></div><div><p>منصة تجمع نبذة الكاتب وأعماله الموثقة في تجربة عربية أنيقة. استكشف المكتبة أو ابدأ محادثة مع المساعد حول ما هو متاح من مصادر.</p><a class="text-link" routerLink="/about">عن الكاتب <span>←</span></a></div></section>
  `,
})
export class HomePage {
  protected readonly books = signal<Book[]>([]);
  protected readonly loading = signal(true);
  protected readonly loadError = signal('');
  constructor(service: BookService) {
    service.list({ page: 1, limit: 4 }).subscribe({
      next: (response) => { this.books.set(response.data); this.loading.set(false); },
      error: (error: { error?: { message?: string } }) => { this.loadError.set(error.error?.message ?? 'تعذر الاتصال بالخادم.'); this.loading.set(false); },
    });
  }
}
