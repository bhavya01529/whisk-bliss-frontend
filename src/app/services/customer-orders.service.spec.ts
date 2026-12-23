import { HttpHeaders, provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { CustomerAuthService } from './customer-auth.service';
import { CustomerOrdersService, CreateCustomerOrderRequest } from './customer-orders.service';
import type { OrderResponse } from './orders-service';

describe('CustomerOrdersService', () => {
  let service: CustomerOrdersService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        CustomerOrdersService,
        {
          provide: CustomerAuthService,
          useValue: {
            getAuthorizationHeaders: () =>
              new HttpHeaders({ Authorization: 'Bearer customer-token' }),
          },
        },
      ],
    });

    service = TestBed.inject(CustomerOrdersService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpTesting.verify());

  it('gets only the signed-in customer route with the customer token', () => {
    const response: OrderResponse[] = [
      {
        id: 19,
        orderNumber: 'WB-20261223-1234',
        customerId: 7,
        customerName: 'Sample Customer',
        address: '12 Main Street, Pune, Maharashtra 411001',
        createdAt: '2026-12-23T06:00:00Z',
        pickupTime: null,
        fulfillmentType: 'Delivery',
        deliveryInstructions: null,
        status: 'Pending',
        subtotal: 500,
        tax: 90,
        total: 590,
        notes: null,
        items: [],
      },
    ];
    let customerOrders: OrderResponse[] | undefined;

    service.getCustomerOrders(7).subscribe((orders) => {
      customerOrders = orders;
    });

    const request = httpTesting.expectOne(
      'https://localhost:7102/api/Orders/customer/7',
    );
    expect(request.request.method).toBe('GET');
    expect(request.request.headers.get('Authorization')).toBe(
      'Bearer customer-token',
    );
    request.flush(response);

    expect(customerOrders).toEqual(response);
  });

  it('posts the existing CreateOrderDto to the orders API with the customer token', () => {
    const requestBody: CreateCustomerOrderRequest = {
      customerId: 7,
      pickupTime: null,
      fulfillmentType: 'Delivery',
      deliveryAddress: '12 Main Street, Pune, Maharashtra 411001',
      deliveryInstructions: 'Ring the bell',
      notes: null,
      items: [
        {
          menuItemId: 3,
          itemName: 'Chocolate Cake',
          unitPrice: 250,
          quantity: 2,
          specialInstructions: null,
          options: [],
        },
      ],
    };
    const response: OrderResponse = {
      id: 19,
      orderNumber: 'WB-20261223-1234',
      customerId: 7,
      customerName: 'Sample Customer',
      address: requestBody.deliveryAddress,
      createdAt: '2026-12-23T06:00:00Z',
      pickupTime: null,
      fulfillmentType: 'Delivery',
      deliveryInstructions: requestBody.deliveryInstructions,
      status: 'Pending',
      subtotal: 500,
      tax: 90,
      total: 590,
      notes: null,
      items: [],
    };
    let createdOrder: OrderResponse | undefined;

    service.createOrder(requestBody).subscribe((order) => {
      createdOrder = order;
    });

    const request = httpTesting.expectOne('https://localhost:7102/api/Orders');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual(requestBody);
    expect(request.request.headers.get('Authorization')).toBe('Bearer customer-token');
    request.flush(response);

    expect(createdOrder).toEqual(response);
  });
});
