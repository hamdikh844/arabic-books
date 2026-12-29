import { Component, signal } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';

@Component({
  selector: 'app-auth-page', standalone: true, imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="page-wrap auth-page"><div class="auth-card"><span class="eyebrow">{{ registerMode() ? 'انضم إلى مجتمع القرّاء' : 'مرحباً بعودتك' }}</span><h1 class="section-heading">{{ registerMode() ? 'إنشاء حساب' : 'تسجيل الدخول' }}</h1><p class="auth-description">احفظ تجربتك وتابع محادثاتك الأدبية.</p>
      <form [formGroup]="form" (ngSubmit)="submit()">
        @if (registerMode()) { <label>الاسم<input formControlName="name" autocomplete="name" placeholder="اسمك الكامل" /></label> }
        <label>البريد الإلكتروني<input type="email" formControlName="email" autocomplete="email" placeholder="name@example.com" /></label>
        <label>كلمة المرور<input type="password" formControlName="password" [autocomplete]="registerMode() ? 'new-password' : 'current-password'" placeholder="ثمانية أحرف على الأقل" /></label>
        @if (error()) { <p class="form-error" role="alert">{{ error() }}</p> }
        <button class="button-primary auth-submit" [disabled]="form.invalid || submitting()">{{ submitting() ? 'جارٍ التحقق...' : (registerMode() ? 'إنشاء الحساب' : 'دخول') }}</button>
      </form>
      <p class="auth-switch">{{ registerMode() ? 'لديك حساب بالفعل؟' : 'ليس لديك حساب؟' }} <a [routerLink]="registerMode() ? '/login' : '/register'">{{ registerMode() ? 'سجّل الدخول' : 'أنشئ حساباً' }}</a></p>
    </div></section>
  `,
})
export class AuthPage {
  private readonly fb = new FormBuilder();
  protected readonly registerMode = signal(false);
  protected readonly submitting = signal(false);
  protected readonly error = signal('');
  protected readonly form = this.fb.group({ name: [''], email: ['', [Validators.required, Validators.email]], password: ['', [Validators.required, Validators.minLength(8)]] });
  constructor(route: ActivatedRoute, private readonly auth: AuthService, private readonly router: Router) {
    this.registerMode.set(route.snapshot.data['mode'] === 'register');
    if (this.registerMode()) this.form.controls.name.setValidators([Validators.required, Validators.maxLength(80)]);
    else this.form.controls.name.clearValidators();
    this.form.controls.name.updateValueAndValidity();
  }
  protected submit(): void {
    if (this.form.invalid || this.submitting()) { this.form.markAllAsTouched(); return; }
    this.error.set(''); this.submitting.set(true);
    const values = this.form.getRawValue();
    const request = this.registerMode() ? this.auth.register({ name: values.name!, email: values.email!, password: values.password! }) : this.auth.login({ email: values.email!, password: values.password! });
    request.subscribe({ next: () => { this.submitting.set(false); const destination = !this.registerMode() && this.auth.currentUser()?.role === 'admin' ? '/admin' : '/profile'; void this.router.navigateByUrl(destination); }, error: (err: { error?: { message?: string } }) => { this.submitting.set(false); this.error.set(err.error?.message ?? 'تعذر إكمال الطلب. تحقق من بيانات الدخول.'); } });
  }
}
