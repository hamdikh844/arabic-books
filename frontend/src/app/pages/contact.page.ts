import { Component, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import { ContactService } from '../services/contact.service';

@Component({
  selector: 'app-contact-page', standalone: true, imports: [ReactiveFormsModule],
  template: `
    <section class="page-wrap contact-page">
      <header class="page-intro"><span class="eyebrow">تواصل</span><h1 class="page-heading">لديك كلمة؟ <em>نستمع.</em></h1><p class="page-lead">للاستفسارات والملاحظات ومشاركة المصادر الموثوقة، أرسل رسالتك من هنا.</p></header>
      <div class="contact-layout"><div class="contact-aside"><span class="contact-mark">✳</span><h2>نقدّر رسالتك.</h2><p>ساعدنا في بناء مساحة أدبية دقيقة ومحترمة لحقوق أصحاب الكتب والمصادر.</p><div class="notice">لا تشارك بيانات حساسة في نموذج التواصل.</div></div>
        <form class="contact-form" [formGroup]="form" (ngSubmit)="submit()">
          <label>الاسم<input formControlName="name" autocomplete="name" placeholder="اسمك" /></label>
          <label>البريد الإلكتروني<input formControlName="email" type="email" autocomplete="email" placeholder="name@example.com" /></label>
          <label>الرسالة<textarea formControlName="message" rows="5" placeholder="كيف يمكننا مساعدتك؟"></textarea></label>
          @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
          @if (success()) { <p class="form-success" role="status">وصلتنا رسالتك، شكراً لتواصلك.</p> }
          <button class="button-primary" type="submit" [disabled]="form.invalid || sending()">{{ sending() ? 'جارٍ الإرسال...' : 'إرسال الرسالة' }} <span aria-hidden="true">←</span></button>
        </form>
      </div>
    </section>
  `,
})
export class ContactPage {
  private readonly fb = new FormBuilder();
  protected readonly form = this.fb.group({ name: ['', [Validators.required, Validators.maxLength(100)]], email: ['', [Validators.required, Validators.email]], message: ['', [Validators.required, Validators.maxLength(3000)]] });
  protected readonly sending = signal(false); protected readonly success = signal(false); protected readonly error = signal('');
  constructor(private readonly contacts: ContactService) {}
  protected submit(): void {
    if (this.form.invalid || this.sending()) { this.form.markAllAsTouched(); return; }
    this.sending.set(true); this.error.set(''); this.success.set(false);
    this.contacts.send(this.form.getRawValue() as { name: string; email: string; message: string }).pipe(finalize(() => this.sending.set(false))).subscribe({ next: () => { this.success.set(true); this.form.reset(); }, error: (err: { error?: { message?: string } }) => this.error.set(err.error?.message ?? 'تعذر إرسال الرسالة. حاول لاحقاً.') });
  }
}
