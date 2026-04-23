import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { Order, Product, Supplier, SupplierProduct, User } from '../data/mockData';
import { apiRequest } from '../lib/api';
import { useAuth } from './AuthContext';

interface DataContextType {
  products: Product[];
  suppliers: Supplier[];
  supplierProducts: SupplierProduct[];
  orders: Order[];
  users: User[];
  isLoading: boolean;
  refreshData: () => Promise<void>;
  updateProduct: (id: string, updates: Partial<Product>) => Promise<void>;
  addOrder: (order: { supplierId: string; items: Array<{ productId: string; quantity: number }> }) => Promise<void>;
  addSupplier: (supplier: { name: string; contactDetails: string; email: string; password: string }) => Promise<void>;
  addShopOwner: (user: { name: string; email: string; password: string }) => Promise<void>;
  addProductBySupplier: (supplierId: string, product: {
    name: string;
    category: string;
    price: number;
    stockQuantity: number;
    reorderLevel: number;
    supplierPrice: number;
  }) => Promise<void>;
  updateOrderStatus: (orderId: string, status: Order['status']) => Promise<void>;
  getLowStockProducts: () => Product[];
  getSuppliersByProduct: (productId: string) => Supplier[];
  getProductsBySupplier: (supplierId: string) => Product[];
  getSupplierPrice: (supplierId: string, productId: string) => number;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const normalizeProduct = (product: any): Product => ({
  ...product,
  price: Number(product.price ?? 0),
  stockQuantity: Number(product.stockQuantity ?? 0),
  reorderLevel: Number(product.reorderLevel ?? 0),
});

export function DataProvider({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [supplierProducts, setSupplierProducts] = useState<SupplierProduct[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = async () => {
    if (!isAuthenticated) {
      setProducts([]);
      setSuppliers([]);
      setSupplierProducts([]);
      setOrders([]);
      setUsers([]);
      return;
    }

    setIsLoading(true);
    try {
      const [productsData, suppliersData, ordersData] = await Promise.all([
        apiRequest<Product[]>('/products'),
        apiRequest<Supplier[]>('/suppliers'),
        apiRequest<Order[]>('/orders'),
      ]);

      setProducts(productsData.map(normalizeProduct));
      setSuppliers(suppliersData);
      setOrders(ordersData);

      try {
        const usersData = await apiRequest<User[]>('/users');
        setUsers(usersData);
      } catch {
        setUsers([]);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, [isAuthenticated]);

  useEffect(() => {
    const loadRelations = async () => {
      if (!products.length || !suppliers.length || !isAuthenticated) {
        setSupplierProducts([]);
        return;
      }

      try {
        const responses = await Promise.all(
          suppliers.map((supplier) =>
            apiRequest<Array<Product & { supplierPrice?: number }>>(`/suppliers/${supplier.id}/products`)
          )
        );

        const relations: SupplierProduct[] = [];
        responses.forEach((supplierProductsList, index) => {
          supplierProductsList.forEach((product) => {
            relations.push({
              supplierId: suppliers[index].id,
              productId: product.id,
              supplierPrice: Number(product.supplierPrice ?? 0),
            });
          });
        });

        setSupplierProducts(relations);
      } catch {
        setSupplierProducts([]);
      }
    };

    loadRelations();
  }, [products, suppliers, isAuthenticated]);

  const updateProduct = async (id: string, updates: Partial<Product>) => {
    const updated = await apiRequest<Product>(`/products/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });

    setProducts((prev) =>
      prev.map((product) => (product.id === id ? normalizeProduct(updated) : product))
    );
  };

  const addOrder = async (order: { supplierId: string; items: Array<{ productId: string; quantity: number }> }) => {
    const created = await apiRequest<Order>('/orders', {
      method: 'POST',
      body: JSON.stringify(order),
    });

    setOrders((prev) => [created, ...prev]);
  };

  const addSupplier = async (supplier: { name: string; contactDetails: string; email: string; password: string }) => {
    const created = await apiRequest<{ supplier: Supplier; user: User }>('/suppliers', {
      method: 'POST',
      body: JSON.stringify(supplier),
    });

    setSuppliers((prev) => [...prev, created.supplier]);
    setUsers((prev) => [...prev, created.user]);
  };

  const addShopOwner = async (user: { name: string; email: string; password: string }) => {
    const created = await apiRequest<User>('/users/shop-owners', {
      method: 'POST',
      body: JSON.stringify(user),
    });

    setUsers((prev) => [...prev, created]);
  };

  const addProductBySupplier = async (
    supplierId: string,
    product: {
      name: string;
      category: string;
      price: number;
      stockQuantity: number;
      reorderLevel: number;
      supplierPrice: number;
    }
  ) => {
    const created = await apiRequest<Product & { supplierPrice?: number }>(`/suppliers/${supplierId}/products`, {
      method: 'POST',
      body: JSON.stringify(product),
    });

    const normalizedCreated = normalizeProduct(created);

    setProducts((prev) => {
      const exists = prev.some((item) => item.id === normalizedCreated.id);
      if (exists) {
        return prev.map((item) => (item.id === normalizedCreated.id ? normalizedCreated : item));
      }
      return [...prev, normalizedCreated];
    });

    setSupplierProducts((prev) => [
      ...prev,
      {
        supplierId,
        productId: normalizedCreated.id,
        supplierPrice: Number(created.supplierPrice ?? product.supplierPrice ?? 0),
      },
    ]);
  };

  const updateOrderStatus = async (orderId: string, status: Order['status']) => {
    await apiRequest(`/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });

    setOrders((prev) => prev.map((order) => (order.id === orderId ? { ...order, status } : order)));
  };

  const getLowStockProducts = (): Product[] =>
    products.filter((product) => product.stockQuantity <= product.reorderLevel);

  const getSuppliersByProduct = (productId: string): Supplier[] => {
    const supplierIds = supplierProducts
      .filter((item) => item.productId === productId)
      .map((item) => item.supplierId);

    return suppliers.filter((supplier) => supplierIds.includes(supplier.id));
  };

  const getProductsBySupplier = (supplierId: string): Product[] => {
    const productIds = supplierProducts
      .filter((item) => item.supplierId === supplierId)
      .map((item) => item.productId);

    return products.filter((product) => productIds.includes(product.id));
  };

  const getSupplierPrice = (supplierId: string, productId: string): number => {
    const match = supplierProducts.find(
      (item) => item.supplierId === supplierId && item.productId === productId
    );
    return match?.supplierPrice || 0;
  };

  const value = useMemo(
    () => ({
      products,
      suppliers,
      supplierProducts,
      orders,
      users,
      isLoading,
      refreshData,
      updateProduct,
      addOrder,
      addSupplier,
      addShopOwner,
      addProductBySupplier,
      updateOrderStatus,
      getLowStockProducts,
      getSuppliersByProduct,
      getProductsBySupplier,
      getSupplierPrice,
    }),
    [products, suppliers, supplierProducts, orders, users, isLoading]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}