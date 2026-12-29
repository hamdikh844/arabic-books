import { Component, DestroyRef, effect, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { interval, startWith } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ChatWidgetComponent } from './shared/components/chat-widget.component';
import { AuthService } from './services/auth.service';
import { NotificationService } from './services/notification.service';

declare global {
  interface Window {
    googleTranslateElementInit?: () => void;
    google?: { translate?: { TranslateElement: new (options: { pageLanguage: string; includedLanguages: string; autoDisplay: boolean }, elementId: string) => unknown } };
  }
}

@Component({
  selector: 'app-root',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, ChatWidgetComponent, FormsModule, DatePipe],
  templateUrl: './app.html',
})
export class App {
  protected readonly menuOpen = signal(false);
  protected readonly notificationsOpen = signal(false);
  protected readonly notifications: NotificationService = inject<NotificationService>(NotificationService);
  protected searchQuery = '';
  protected language = localStorage.getItem('site-language') || 'ar';
  private translateScriptLoading = false;

  constructor(private readonly router: Router, protected readonly auth: AuthService, destroyRef: DestroyRef) {
    effect((onCleanup) => {
      if (!this.auth.currentUser()) {
        this.notifications.clear();
        return;
      }
      const subscription = interval(30_000).pipe(startWith(0), takeUntilDestroyed(destroyRef)).subscribe(() => this.notifications.refresh().subscribe({ error: () => undefined }));
      onCleanup(() => subscription.unsubscribe());
    });
    if (this.language !== 'ar') {
      document.documentElement.lang = this.language;
      document.documentElement.dir = 'ltr';
      window.setTimeout(() => this.loadTranslationScript(), 0);
    }
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected profileImageUrl(image?: string): string {
    return this.auth.profileImageUrl(image);
  }

  protected toggleNotifications(): void {
    this.notificationsOpen.update((open) => !open);
    if (this.notificationsOpen()) this.notifications.refresh().subscribe();
  }

  protected openNotification(id: string, link: string): void {
    this.notifications.markRead(id).subscribe();
    this.notificationsOpen.set(false);
    void this.router.navigateByUrl(link);
  }

  protected toggleMenu(): void {
    this.menuOpen.update((isOpen) => !isOpen);
  }

  protected changeLanguage(event: Event): void {
    this.language = (event.target as HTMLSelectElement).value;
    localStorage.setItem('site-language', this.language);
    document.documentElement.lang = this.language;
    document.documentElement.dir = this.language === 'ar' ? 'rtl' : 'ltr';
    if (this.language === 'ar') {
      document.cookie = 'googtrans=/ar/ar;path=/';
      window.location.reload();
      return;
    }
    if (window.google?.translate?.TranslateElement) {
      this.applyTranslation();
      return;
    }
    this.loadTranslationScript();
  }

  private loadTranslationScript(): void {
    if (window.google?.translate?.TranslateElement) {
      this.applyTranslation();
      return;
    }
    if (this.translateScriptLoading) return;
    this.translateScriptLoading = true;
    window.googleTranslateElementInit = () => {
      const TranslateElement = window.google?.translate?.TranslateElement;
      if (TranslateElement) new TranslateElement({ pageLanguage: 'ar', includedLanguages: 'en,fr', autoDisplay: false }, 'google_translate_element');
      window.setTimeout(() => this.applyTranslation(), 500);
    };
    const script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.async = true;
    script.onerror = () => { this.translateScriptLoading = false; };
    document.head.appendChild(script);
  }

  private applyTranslation(): void {
    const select = document.querySelector<HTMLSelectElement>('.goog-te-combo');
    if (!select) { window.setTimeout(() => this.applyTranslation(), 250); return; }
    select.value = this.language;
    select.dispatchEvent(new Event('change'));
  }

  protected searchBooks(): void {
    const query = this.searchQuery.trim();
    if (!query) return;
    void this.router.navigate(['/books'], { queryParams: { search: query } });
    this.closeMenu();
  }
}
