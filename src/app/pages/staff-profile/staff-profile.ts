import { Component, computed, inject } from '@angular/core';
import { StaffAuthService } from '../../services/staff-auth.service';

@Component({
  selector: 'app-staff-profile',
  templateUrl: './staff-profile.html',
  styleUrl: './staff-profile.scss',
})
export class StaffProfilePage {
  private readonly auth = inject(StaffAuthService);
  protected readonly staff = this.auth.getCurrentStaff();
  protected readonly roles = this.auth.getCurrentRoles();
  protected readonly permissions = computed(() => this.auth.getCurrentPermissions());
}
