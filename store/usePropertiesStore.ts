import { create } from 'zustand';
import { Property } from '../types';
import { propertiesAPI } from '../services/api';

interface PropertiesState {
  properties: Property[];
  selectedProperty: Property | null;
  isLoading: boolean;
  error: string | null;
  
  fetchProperties: (params?: { page?: number; limit?: number; municipio?: string }) => Promise<void>;
  getProperty: (id: string) => Promise<void>;
  createProperty: (data: any) => Promise<void>;
  updateProperty: (id: string, data: any) => Promise<void>;
  deleteProperty: (id: string) => Promise<void>;
  setSelectedProperty: (property: Property | null) => void;
  clearError: () => void;
}

export const usePropertiesStore = create<PropertiesState>((set) => ({
  properties: [],
  selectedProperty: null,
  isLoading: false,
  error: null,

  fetchProperties: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const response = await propertiesAPI.list(params);
      set({
        properties: response.data.data || response.data,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch properties',
        isLoading: false,
      });
    }
  },

  getProperty: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      const response = await propertiesAPI.getOne(id);
      set({
        selectedProperty: response.data,
        isLoading: false,
      });
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to fetch property',
        isLoading: false,
      });
    }
  },

  createProperty: async (data) => {
    set({ isLoading: true, error: null });
    try {
      const response = await propertiesAPI.create(data);
      set((state) => ({
        properties: [...state.properties, response.data],
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to create property',
        isLoading: false,
      });
      throw error;
    }
  },

  updateProperty: async (id: string, data: any) => {
    set({ isLoading: true, error: null });
    try {
      const response = await propertiesAPI.update(id, data);
      set((state) => ({
        properties: state.properties.map((p) =>
          p._id === id ? response.data : p
        ),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to update property',
        isLoading: false,
      });
      throw error;
    }
  },

  deleteProperty: async (id: string) => {
    set({ isLoading: true, error: null });
    try {
      await propertiesAPI.delete(id);
      set((state) => ({
        properties: state.properties.filter((p) => p._id !== id),
        isLoading: false,
      }));
    } catch (error: any) {
      set({
        error: error.response?.data?.message || 'Failed to delete property',
        isLoading: false,
      });
      throw error;
    }
  },

  setSelectedProperty: (property: Property | null) => {
    set({ selectedProperty: property });
  },

  clearError: () => {
    set({ error: null });
  },
}));

