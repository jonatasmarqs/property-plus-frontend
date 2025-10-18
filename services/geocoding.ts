import axios from 'axios';
import Constants from 'expo-constants';

const GOOGLE_MAPS_API_KEY = Constants.expoConfig?.extra?.googleMapsApiKey || 
                             process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY || 
                             '';

const geocodingAPI = axios.create({
  baseURL: 'https://maps.googleapis.com/maps/api/geocode',
  timeout: 10000,
});

export interface GeocodingResult {
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
    location_type: string;
  };
  plus_code?: {
    compound_code: string;
    global_code: string;
  };
  address_components: Array<{
    long_name: string;
    short_name: string;
    types: string[];
  }>;
}

export interface GeocodingResponse {
  results: GeocodingResult[];
  status: string;
}

/**
 * Convert address to coordinates and Plus Code
 */
export const geocodeAddress = async (address: string): Promise<GeocodingResult | null> => {
  try {
    const response = await geocodingAPI.get<GeocodingResponse>('/json', {
      params: {
        address,
        key: GOOGLE_MAPS_API_KEY,
      },
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      return response.data.results[0];
    }

    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Convert coordinates to address and Plus Code
 */
export const reverseGeocode = async (
  lat: number,
  lng: number
): Promise<GeocodingResult | null> => {
  try {
    const response = await geocodingAPI.get<GeocodingResponse>('/json', {
      params: {
        latlng: `${lat},${lng}`,
        key: GOOGLE_MAPS_API_KEY,
      },
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      return response.data.results[0];
    }

    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

/**
 * Convert Plus Code to coordinates
 */
export const decodePlusCode = async (plusCode: string): Promise<GeocodingResult | null> => {
  try {
    const response = await geocodingAPI.get<GeocodingResponse>('/json', {
      params: {
        address: plusCode,
        key: GOOGLE_MAPS_API_KEY,
      },
    });

    if (response.data.status === 'OK' && response.data.results.length > 0) {
      return response.data.results[0];
    }

    return null;
  } catch (error) {
    console.error('Plus Code decoding error:', error);
    return null;
  }
};

/**
 * Validate Plus Code format
 * Format: 8 chars + '+' + 2-7 chars
 * Example: 9FWM33GV+HQ
 */
export const isValidPlusCode = (code: string): boolean => {
  const OLC_ALPHABET = '23456789CFGHJMPQRVWX';
  const regex = new RegExp(`^[${OLC_ALPHABET}]{8}\\+[${OLC_ALPHABET}]{2,7}$`, 'i');
  return regex.test(code.trim().toUpperCase());
};

/**
 * Format Plus Code to uppercase
 */
export const formatPlusCode = (code: string): string => {
  return code.trim().toUpperCase();
};

