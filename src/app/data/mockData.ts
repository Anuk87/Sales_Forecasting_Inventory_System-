// Mock data for the Inventory Management System

export type UserRole = 'admin' | 'shop_owner' | 'supplier';

export interface User {
  id: string;
  email: string;
  password?: string; // Optional on frontend responses
  name: string;
  role: UserRole;
  contactDetails?: string;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stockQuantity: number;
  reorderLevel: number;
}

export interface Supplier {
  id: string;
  name: string;
  contactDetails: string;
  userId: string; // Link to user account
}

export interface SupplierProduct {
  supplierId: string;
  productId: string;
  supplierPrice: number;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
}

export interface Order {
  id: string;
  shopOwnerId: string;
  shopOwnerName: string;
  supplierId: string;
  supplierName: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'confirmed' | 'shipped' | 'delivered';
  orderDate: string;
}

// Mock users
export const mockUsers: User[] = [
  {
    id: 'user-1',
    email: 'admin@inventory.com',
    password: 'admin123',
    name: 'Admin User',
    role: 'admin',
  },
  {
    id: 'user-2',
    email: 'shop@example.com',
    password: 'shop123',
    name: 'John Shop',
    role: 'shop_owner',
  },
  {
    id: 'user-3',
    email: 'supplier1@example.com',
    password: 'supplier123',
    name: 'Global Supplies Co.',
    role: 'supplier',
    contactDetails: '+1-555-0101',
  },
  {
    id: 'user-4',
    email: 'supplier2@example.com',
    password: 'supplier123',
    name: 'Tech Parts Inc.',
    role: 'supplier',
    contactDetails: '+1-555-0102',
  },
  {
    id: 'user-5',
    email: 'shop2@example.com',
    password: 'shop123',
    name: 'Sarah Store',
    role: 'shop_owner',
  },
];

// Mock suppliers
export const mockSuppliers: Supplier[] = [
  {
    id: 'supplier-1',
    name: 'Global Supplies Co.',
    contactDetails: '+1-555-0101 | contact@globalsupplies.com',
    userId: 'user-3',
  },
  {
    id: 'supplier-2',
    name: 'Tech Parts Inc.',
    contactDetails: '+1-555-0102 | info@techparts.com',
    userId: 'user-4',
  },
];

// Mock products
export const mockProducts: Product[] = [
  {
    id: 'prod-1',
    name: 'Laptop Dell XPS 13',
    category: 'Electronics',
    price: 999.99,
    stockQuantity: 5,
    reorderLevel: 10,
  },
  {
    id: 'prod-2',
    name: 'Wireless Mouse',
    category: 'Accessories',
    price: 29.99,
    stockQuantity: 45,
    reorderLevel: 20,
  },
  {
    id: 'prod-3',
    name: 'USB-C Cable',
    category: 'Cables',
    price: 12.99,
    stockQuantity: 8,
    reorderLevel: 15,
  },
  {
    id: 'prod-4',
    name: 'Mechanical Keyboard',
    category: 'Accessories',
    price: 79.99,
    stockQuantity: 25,
    reorderLevel: 10,
  },
  {
    id: 'prod-5',
    name: 'Monitor 27"',
    category: 'Electronics',
    price: 349.99,
    stockQuantity: 3,
    reorderLevel: 8,
  },
  {
    id: 'prod-6',
    name: 'Webcam HD',
    category: 'Electronics',
    price: 69.99,
    stockQuantity: 15,
    reorderLevel: 12,
  },
  {
    id: 'prod-7',
    name: 'Headphones',
    category: 'Audio',
    price: 149.99,
    stockQuantity: 20,
    reorderLevel: 15,
  },
  {
    id: 'prod-8',
    name: 'Phone Case',
    category: 'Accessories',
    price: 19.99,
    stockQuantity: 2,
    reorderLevel: 25,
  },
];

// Mock supplier-product relationships (many-to-many)
export const mockSupplierProducts: SupplierProduct[] = [
  // Global Supplies Co. products
  { supplierId: 'supplier-1', productId: 'prod-1', supplierPrice: 899.99 },
  { supplierId: 'supplier-1', productId: 'prod-2', supplierPrice: 24.99 },
  { supplierId: 'supplier-1', productId: 'prod-3', supplierPrice: 10.99 },
  { supplierId: 'supplier-1', productId: 'prod-5', supplierPrice: 299.99 },
  { supplierId: 'supplier-1', productId: 'prod-7', supplierPrice: 129.99 },
  { supplierId: 'supplier-1', productId: 'prod-8', supplierPrice: 15.99 },
  
  // Tech Parts Inc. products
  { supplierId: 'supplier-2', productId: 'prod-1', supplierPrice: 919.99 },
  { supplierId: 'supplier-2', productId: 'prod-3', supplierPrice: 11.49 },
  { supplierId: 'supplier-2', productId: 'prod-4', supplierPrice: 69.99 },
  { supplierId: 'supplier-2', productId: 'prod-5', supplierPrice: 319.99 },
  { supplierId: 'supplier-2', productId: 'prod-6', supplierPrice: 59.99 },
];

// Mock orders
export const mockOrders: Order[] = [
  {
    id: 'order-1',
    shopOwnerId: 'user-2',
    shopOwnerName: 'John Shop',
    supplierId: 'supplier-1',
    supplierName: 'Global Supplies Co.',
    items: [
      { productId: 'prod-1', productName: 'Laptop Dell XPS 13', quantity: 5, price: 899.99 },
      { productId: 'prod-3', productName: 'USB-C Cable', quantity: 10, price: 10.99 },
    ],
    totalAmount: 4609.85,
    status: 'pending',
    orderDate: '2026-04-05',
  },
  {
    id: 'order-2',
    shopOwnerId: 'user-2',
    shopOwnerName: 'John Shop',
    supplierId: 'supplier-2',
    supplierName: 'Tech Parts Inc.',
    items: [
      { productId: 'prod-4', productName: 'Mechanical Keyboard', quantity: 8, price: 69.99 },
      { productId: 'prod-6', productName: 'Webcam HD', quantity: 5, price: 59.99 },
    ],
    totalAmount: 859.87,
    status: 'confirmed',
    orderDate: '2026-04-03',
  },
];
