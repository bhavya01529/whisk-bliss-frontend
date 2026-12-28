import { Component, computed, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CustomerAuthService } from '../../services/customer-auth.service';

@Component({
  selector: 'app-customer-home',
  imports: [RouterLink],
  templateUrl: './customer-home.html',
  styleUrl: './customer-home.scss',
})
export class CustomerHomePage {
  private readonly customerAuth = inject(CustomerAuthService);

  protected readonly menuHref = computed(() =>
    this.customerAuth.isLoggedIn() ? '/customer/menu' : '/customer/login',
  );
  protected readonly accountLabel = computed(() =>
    this.customerAuth.isLoggedIn() ? 'Explore menu' : 'Sign in',
  );
}
