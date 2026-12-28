import { Component, computed, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { ManagementAccessService } from '../../services/management-access.service';

const featureText: Record<string, { title: string; detail: string }> = {
  production: { title: 'Production management', detail: 'The current API has no production task, schedule, assignment or quality-check endpoints. Production data is not shown until those endpoints exist.' },
  inventory: { title: 'Inventory management', detail: 'The current API has no inventory item, stock level or transaction endpoints. No sample stock values are being presented as live data.' },
  delivery: { title: 'Delivery management', detail: 'The current API has no delivery assignment or tracking endpoints. No live tracking status is available.' },
  customers: { title: 'Customer management', detail: 'The current API has no management endpoint for customer search, customer details or account changes.' },
  reports: { title: 'Reports & analytics', detail: 'Order activity is available on the dashboard. Payment settlement, inventory and delivery reporting APIs are not available yet.' },
  notifications: { title: 'Notifications', detail: 'There is no notifications endpoint in the current backend.' },
  settings: { title: 'Website settings', detail: 'There is no website settings endpoint in the current backend.' },
  audit: { title: 'Audit logs', detail: 'There is no audit log endpoint in the current backend.' },
  profile: { title: 'Your management profile', detail: 'Your name, staff identifier, roles and permissions are loaded from the current management access API.' },
  forbidden: { title: 'Access unavailable', detail: 'Your current account does not have permission to open this section.' },
};

@Component({
  selector: 'app-management-feature',
  imports: [AsyncPipe, RouterLink],
  templateUrl: './management-feature.html',
  styleUrl: './management-feature.scss',
})
export class ManagementFeaturePage {
  private readonly route = inject(ActivatedRoute);
  private readonly management = inject(ManagementAccessService);
  protected readonly access = this.management.getCurrentAccess();
  protected readonly section = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('section') ?? 'profile')),
    { initialValue: this.route.snapshot.paramMap.get('section') ?? 'profile' },
  );
  protected readonly content = computed(() => featureText[this.section()] ?? {
    title: 'Section not found', detail: 'This section is not configured in the current frontend.',
  });
}
