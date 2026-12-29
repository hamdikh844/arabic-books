import { Routes } from '@angular/router';
import { HomePage } from './pages/home.page';
import { AboutPage } from './pages/about.page';
import { BooksPage } from './pages/books.page';
import { BookDetailPage } from './pages/book-detail.page';
import { ChatPage } from './pages/chat.page';
import { ContactPage } from './pages/contact.page';
import { AuthPage } from './pages/auth.page';
import { ProfilePage } from './pages/profile.page';
import { AdminPage } from './pages/admin.page';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';

export const routes: Routes = [
	{ path: '', component: HomePage, title: 'الرئيسية | عبد الحفيظ' },
	{ path: 'about', component: AboutPage, title: 'عن الكاتب | عبد الحفيظ' },
	{ path: 'books', component: BooksPage, title: 'المكتبة | عبد الحفيظ' },
	{ path: 'books/:id', component: BookDetailPage, title: 'تفاصيل الكتاب | عبد الحفيظ' },
	{ path: 'chat', component: ChatPage, title: 'اسأل المساعد | عبد الحفيظ' },
	{ path: 'contact', component: ContactPage, title: 'تواصل معنا | عبد الحفيظ' },
	{ path: 'login', component: AuthPage, data: { mode: 'login' }, title: 'تسجيل الدخول | عبد الحفيظ' },
	{ path: 'register', component: AuthPage, data: { mode: 'register' }, title: 'إنشاء حساب | عبد الحفيظ' },
	{ path: 'profile', component: ProfilePage, canActivate: [authGuard], title: 'الملف الشخصي | عبد الحفيظ' },
	{ path: 'admin', component: AdminPage, canActivate: [authGuard, adminGuard], title: 'لوحة الإدارة | عبد الحفيظ' },
	{ path: '**', redirectTo: '' },
];
