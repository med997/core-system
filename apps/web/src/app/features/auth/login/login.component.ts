
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/auth/auth.service';
import { Router } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { MessageService } from 'primeng/api';
import { ToastModule } from 'primeng/toast';
import { TranslateModule, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ButtonModule, InputTextModule, PasswordModule, ToastModule, TranslateModule],
  providers: [MessageService],
  template: `
    <div class="relative min-h-screen w-full overflow-hidden bg-slate-50 flex items-center justify-center p-4">
        
        <!-- Animated Background Mesh -->
        <div class="absolute inset-0 z-0 overflow-hidden">
             <div class="absolute top-[-10%] start-[-10%] w-[50%] h-[50%] bg-primary-200/40 rounded-full blur-[120px] animate-blob"></div>
             <div class="absolute bottom-[-10%] end-[-10%] w-[50%] h-[50%] bg-indigo-200/40 rounded-full blur-[120px] animate-blob animation-delay-2000"></div>
             <div class="absolute top-[30%] start-[30%] w-[30%] h-[30%] bg-teal-200/40 rounded-full blur-[100px] animate-blob animation-delay-4000"></div>
             <!-- Grid Pattern Overlay -->
             <div class="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 brightness-100 contrast-150 mix-blend-overlay"></div>
        </div>

        <!-- Login Card -->
        <div class="relative z-10 w-full max-w-[420px] glass-panel rounded-3xl p-10 border border-white/50 shadow-2xl backdrop-blur-xl animate-scale-in">
            
            <!-- Logo area -->
            <div class="flex flex-col items-center mb-8">
                <div class="w-14 h-14 bg-gradient-to-br from-primary-600 to-primary-800 rounded-xl flex items-center justify-center shadow-lg shadow-primary-500/30 mb-4 transform rotate-3">
                    <i class="pi pi-bolt text-2xl text-white"></i>
                </div>
                <h1 class="text-2xl font-bold text-slate-800 tracking-tight">{{ 'LOGIN.WELCOME_BACK' | translate }}</h1>
                <p class="text-slate-500 text-sm mt-1">{{ 'LOGIN.SIGN_IN_SUBTITLE' | translate }}</p>
            </div>
            
            <div class="space-y-6">
                <div class="space-y-2">
                    <label for="username" class="block text-xs font-bold text-slate-500 ms-1 uppercase tracking-wider">{{ 'LOGIN.USERNAME_LABEL' | translate }}</label>
                    <div class="relative group">
                         <i class="pi pi-user absolute start-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors z-10"></i>
                         <input pInputText id="username" [(ngModel)]="username" 
                            class="w-full ps-11 py-3.5 bg-white/70 border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium text-slate-800" 
                            [placeholder]="'LOGIN.USERNAME_PLACEHOLDER' | translate" />
                    </div>
                </div>
                
                <div class="space-y-2">
                     <div class="flex items-center justify-between ms-1">
                        <label for="password" class="text-xs font-bold text-slate-500 uppercase tracking-wider">{{ 'LOGIN.PASSWORD_LABEL' | translate }}</label>
                        <a href="#" class="text-xs font-semibold text-primary-600 hover:text-primary-700 transition-colors">{{ 'LOGIN.FORGOT_PASSWORD' | translate }}</a>
                     </div>
                     <div class="relative group">
                        <i class="pi pi-lock absolute start-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors z-10"></i>
                        <p-password id="password" [(ngModel)]="password" [feedback]="false" styleClass="w-full" 
                            [inputStyleClass]="'w-full ps-11 py-3.5 bg-white/70 border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all font-medium text-slate-800'"
                            placeholder="••••••••"></p-password>
                     </div>
                </div>

                <p-button [label]="'LOGIN.SIGN_IN_BUTTON' | translate" (onClick)="login()" [loading]="loading"
                    styleClass="w-full bg-slate-900 border-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-bold shadow-xl shadow-slate-900/20 transition-all transform hover:-translate-y-0.5 active:translate-y-0 text-base"></p-button>
            
                <div class="relative flex py-2 items-center">
                    <div class="flex-grow border-t border-slate-200"></div>
                    <span class="flex-shrink px-4 text-slate-400 text-xs font-medium uppercase">{{ 'LOGIN.OR_CONTINUE_WITH' | translate }}</span>
                    <div class="flex-grow border-t border-slate-200"></div>
                </div>

                <div class="grid grid-cols-2 gap-4">
                    <button class="flex items-center justify-center py-2.5 px-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-600 font-medium text-sm shadow-sm group" (click)="loginWithGoogle()">
                         <i class="pi pi-google me-2 text-slate-500 group-hover:text-red-500 transition-colors"></i> Google
                    </button>
                    <button class="flex items-center justify-center py-2.5 px-4 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 hover:border-slate-300 transition-all text-slate-600 font-medium text-sm shadow-sm group" (click)="loginWithGitHub()">
                         <i class="pi pi-github me-2 text-slate-500 group-hover:text-slate-900 transition-colors"></i> GitHub
                    </button>
                </div>
            </div>
            
            <p class="text-center text-sm text-slate-500 mt-8">
                {{ 'LOGIN.NO_ACCOUNT' | translate }} <a href="#" class="font-bold text-primary-600 hover:text-primary-800 transition-colors">{{ 'LOGIN.CREATE_ONE' | translate }}</a>
            </p>
        </div>
        
        <p-toast></p-toast>
    </div>
  `,
  styles: [`
    @keyframes blob {
        0% { transform: translate(0px, 0px) scale(1); }
        33% { transform: translate(30px, -50px) scale(1.1); }
        66% { transform: translate(-20px, 20px) scale(0.9); }
        100% { transform: translate(0px, 0px) scale(1); }
    }
    .animate-blob {
        animation: blob 7s infinite;
    }
    .animation-delay-2000 {
        animation-delay: 2s;
    }
    .animation-delay-4000 {
        animation-delay: 4s;
    }
    .animate-scale-in {
        animation: scaleIn 0.5s ease-out forwards;
    }
    @keyframes scaleIn {
        from { opacity: 0; transform: scale(0.95); }
        to { opacity: 1; transform: scale(1); }
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  loading = false;

  constructor(private authService: AuthService, private router: Router, private messageService: MessageService, private translate: TranslateService) {}

  login() {
    this.loading = true;
    this.authService.login(this.username, this.password).subscribe({
      next: () => {
          this.loading = false;
          this.router.navigate(['/organization/business']);
      },
      error: (err) => {
          this.loading = false;
          let detail = this.translate.instant('LOGIN.ERROR_AUTH_FAILED');
          if (err.status === 0) {
            detail = this.translate.instant('LOGIN.ERROR_NETWORK');
          } else if (err.status === 401) {
            detail = this.translate.instant('LOGIN.ERROR_INVALID_CREDENTIALS');
          }
          this.messageService.add({severity:'error', summary: this.translate.instant('LOGIN.ERROR_TITLE'), detail: detail});
          console.error(err);
      }
    });
  }

  loginWithGoogle() {
    // TODO: Implement Google OAuth integration
    this.messageService.add({severity:'info', summary: 'Google Login', detail: 'Google OAuth integration will be implemented here' });
    console.log('Google OAuth login initiated...');
  }

  loginWithGitHub() {
    // TODO: Implement GitHub OAuth integration
    this.messageService.add({severity:'info', summary: 'GitHub Login', detail: 'GitHub OAuth integration will be implemented here' });
    console.log('GitHub OAuth login initiated...');
  }
}
