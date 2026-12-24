import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  StaffAuthService,
  type StaffAttendanceResponse,
} from '../../services/staff-auth.service';

interface AttendanceRow {
  staffName: string;
  checkInTime: string;
  checkOutTime: string;
}

const staffNameStorageKey = 'staffDisplayName';

function formatIstTime(isoString: string | null): string {
  if (!isoString) {
    return 'Not checked out';
  }

  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) {
    return isoString;
  }

  return parsed.toLocaleTimeString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

@Component({
  selector: 'app-staff-attendance',
  imports: [RouterLink],
  templateUrl: './staff-attendance.html',
  styleUrl: './staff-attendance.scss',
})
export class StaffAttendancePage implements OnInit {
  private readonly auth = inject(StaffAuthService);
  private readonly router = inject(Router);

  protected readonly loading = signal(true);
  protected readonly errorMessage = signal('');
  protected readonly rows = signal<AttendanceRow[]>([]);

  ngOnInit(): void {

    console.log('Attendance page opened');
    console.log('Staff token:', this.auth.getToken());


    if (!this.auth.isLoggedIn()) {
      console.error(
        'Staff token missing. Redirecting to staff login.'
      );

      void this.router.navigateByUrl('/staff/login');
      return;
    }

    const storedName = sessionStorage.getItem(staffNameStorageKey)?.trim() ?? '';

    this.auth.getMyAttendance().subscribe({
      next: (response: StaffAttendanceResponse) => {
        console.log('Attendance API response:', response);
        const staffName = storedName || response.staffId;
        this.rows.set(
          response.records.map((entry) => ({
            staffName,
            checkInTime: formatIstTime(entry.loginTimeIndia),
            checkOutTime: formatIstTime(entry.logoutTimeIndia),
          })),
        );
        this.loading.set(false);
      },
      error: (error: unknown) => {
        this.loading.set(false);
        if (error instanceof HttpErrorResponse && error.status === 401) {
          console.error('Attendance API returned 401:', error);
          this.errorMessage.set('Your staff seesion is not authorized. Please check your login token.');
          //void this.router.navigateByUrl('/staff/login');
          return;
        }
        console.error('Attendance loading error:', error);
        this.errorMessage.set('Could not load attendance records.');
      },
    });
  }
}
