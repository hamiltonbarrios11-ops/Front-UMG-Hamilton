import { provideHttpClient } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideRouter } from '@angular/router';
import { LucideAngularModule, LayoutDashboard, CalendarPlus, ListChecks, CalendarDays, Users, Building2, Lock, History, LogOut, KeyRound, FlaskConical, Plus, X, Check, ChevronLeft, ChevronRight, Pencil, ShieldAlert, RotateCcw, UserX } from 'lucide-angular';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideAnimations(),
    importProvidersFrom(
      LucideAngularModule.pick({
        LayoutDashboard,
        CalendarPlus,
        ListChecks,
        CalendarDays,
        Users,
        Building2,
        Lock,
        History,
        LogOut,
        KeyRound,
        FlaskConical,
        Plus,
        X,
        Check,
        ChevronLeft,
        ChevronRight,
        Pencil,
        ShieldAlert,
        RotateCcw,
        UserX,
      })
    ),
  ],
};
