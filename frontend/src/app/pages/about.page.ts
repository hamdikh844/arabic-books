import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthorService, Author } from '../services/author.service';
import { signal } from '@angular/core';

@Component({
  selector: 'app-about-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    <section class="page-wrap">
      <header class="page-intro">
        <span class="eyebrow">عن الكاتب</span>
        <h1 class="page-heading">سيرةٌ تُكتب <em>بالمصادر.</em></h1>
        <p class="page-lead">نؤمن أن لكل حكاية جذوراً، وأن تقديم السيرة الأدبية مسؤولية. لذلك ستجد هنا المعلومات التي يمكن توثيقها فقط.</p>
      </header>
      <div class="about-layout">
        <div class="about-monogram" aria-hidden="true"><span>ع</span><small>عبد الحفيظ</small></div>
        <div class="about-content">
          @if (loading()) { <p>جارٍ تحميل المعلومات...</p> }
          @else if (author(); as item) { <h2 class="section-heading">عن {{ item.name }}</h2><p>{{ item.biography || 'لم تُضف بعد تفاصيل السيرة. ستُنشر بعد مراجعة مصادر موثوقة.' }}</p><hr class="section-rule"><h3>محطات أدبية</h3>@if (item.achievements.length) { <ul>@for (achievement of item.achievements; track achievement) { <li>{{ achievement }}</li> }</ul> } @else { <p>لا توجد إنجازات موثقة مضافة بعد.</p> } }
          @else { <div class="notice"><strong>ملاحظة توثيقية</strong><br>{{ error() || 'لم تُضف بعد معلومات موثقة عن السيرة أو الإنجازات.' }} لن نعرض معلومات تخمينية على أنها حقائق.</div><h2 class="section-heading">عن عبد الحفيظ</h2> }
          <a class="button-secondary" routerLink="/books">انتقل إلى المكتبة <span aria-hidden="true">←</span></a>
        </div>
      </div>
    </section>
  `,
})
export class AboutPage {
  protected readonly author = signal<Author | null>(null); protected readonly loading = signal(true); protected readonly error = signal('');
  constructor(service: AuthorService) { service.get().subscribe({ next: (result) => { this.author.set(result.data); this.loading.set(false); }, error: (err: { error?: { message?: string } }) => { this.error.set(err.error?.message ?? 'تعذر تحميل معلومات الكاتب من الخادم.'); this.loading.set(false); } }); }
}
