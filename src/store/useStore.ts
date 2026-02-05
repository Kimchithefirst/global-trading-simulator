import { create } from 'zustand';
import { Company, Product, TradeOrder, MarketingCampaign } from '../types';

interface AppState {
  company: Company | null;
  selectedProduct: Product | null;
  setCompany: (company: Company) => void;
  addProduct: (product: Product) => void;
  updateProduct: (productId: string, product: Product) => void;
  deleteProduct: (productId: string) => void;
  setSelectedProduct: (product: Product | null) => void;
  placeOrder: (order: TradeOrder) => void;
  updateOrder: (orderId: string, updates: Partial<TradeOrder>) => void;
  cancelOrder: (orderId: string) => void;
  updateInventory: (materialId: string, quantity: number, location: string) => void;
  updateCompanyStats: (revenue: number, expenses: number) => void;
  addMarketingCampaign: (campaign: MarketingCampaign) => void;
  updateMarketingCampaign: (campaignId: string, updates: Partial<MarketingCampaign>) => void;
  updateProductMarketing: (productId: string, updates: Partial<Product>) => void;
}

export const useStore = create<AppState>((set) => ({
  company: null,
  selectedProduct: null,
  setCompany: (company) => set({ company }),
  addProduct: (product) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          products: [...state.company.products, product],
        },
      };
    }),
  updateProduct: (productId, product) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          products: state.company.products.map((p) =>
            p.id === productId ? product : p
          ),
        },
      };
    }),
  deleteProduct: (productId) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          products: state.company.products.filter((p) => p.id !== productId),
        },
        selectedProduct:
          state.selectedProduct?.id === productId
            ? null
            : state.selectedProduct,
      };
    }),
  setSelectedProduct: (product) => set({ selectedProduct: product }),
  placeOrder: (order) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          orders: [...state.company.orders, order],
          budget: state.company.budget - order.price * order.quantity,
        },
      };
    }),
  updateOrder: (orderId, updates) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          orders: state.company.orders.map((o) =>
            o.id === orderId ? { ...o, ...updates } : o
          ),
        },
      };
    }),
  cancelOrder: (orderId) =>
    set((state) => {
      if (!state.company) return state;
      const order = state.company.orders.find((o) => o.id === orderId);
      if (!order) return state;
      return {
        company: {
          ...state.company,
          orders: state.company.orders.filter((o) => o.id !== orderId),
          budget: state.company.budget + order.price * order.quantity,
        },
      };
    }),
  updateInventory: (materialId, quantity, location) =>
    set((state) => {
      if (!state.company) return state;
      const existing = state.company.inventory.find(
        (inv) => inv.materialId === materialId && inv.location === location
      );
      const newInventory = existing
        ? state.company.inventory.map((inv) =>
            inv.materialId === materialId && inv.location === location
              ? { ...inv, quantity: inv.quantity + quantity }
              : inv
          )
        : [...state.company.inventory, { materialId, quantity, location }];
      return {
        company: {
          ...state.company,
          inventory: newInventory.filter((inv) => inv.quantity > 0),
        },
      };
    }),
  updateCompanyStats: (revenue, expenses) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          totalRevenue: state.company.totalRevenue + revenue,
          totalExpenses: state.company.totalExpenses + expenses,
          budget: state.company.budget + revenue - expenses,
        },
      };
    }),
  addMarketingCampaign: (campaign) =>
    set((state) => {
      if (!state.company) return state;
      const updatedProducts = state.company.products.map((p) =>
        p.id === campaign.productId
          ? {
              ...p,
              marketingBudget: (p.marketingBudget || 0) + campaign.budget,
              brandAwareness: Math.min(100, (p.brandAwareness || 0) + Math.floor(campaign.budget / 100)),
            }
          : p
      );
      return {
        company: {
          ...state.company,
          marketingCampaigns: [...state.company.marketingCampaigns, campaign],
          products: updatedProducts,
          budget: state.company.budget - campaign.budget,
          totalMarketingSpend: state.company.totalMarketingSpend + campaign.budget,
        },
      };
    }),
  updateMarketingCampaign: (campaignId, updates) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          marketingCampaigns: state.company.marketingCampaigns.map((c) =>
            c.id === campaignId ? { ...c, ...updates } : c
          ),
        },
      };
    }),
  updateProductMarketing: (productId, updates) =>
    set((state) => {
      if (!state.company) return state;
      return {
        company: {
          ...state.company,
          products: state.company.products.map((p) =>
            p.id === productId ? { ...p, ...updates } : p
          ),
        },
      };
    }),
}));
