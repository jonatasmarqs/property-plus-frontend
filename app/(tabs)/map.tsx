import React, { useEffect, useState, useRef } from 'react';
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  ActivityIndicator,
} from 'react-native';
import MapView, { Marker, Polygon, Callout, PROVIDER_GOOGLE } from 'react-native-maps';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { usePropertiesStore } from '../../store/usePropertiesStore';
import { Property } from '../../types';

export default function MapScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const mapRef = useRef<MapView>(null);
  const { properties, isLoading, fetchProperties } = usePropertiesStore();
  const [region, setRegion] = useState({
    latitude: -21.5282835667493,
    longitude: -51.0882115351977,
    latitudeDelta: 0.1,
    longitudeDelta: 0.1,
  });
  const [userLocation, setUserLocation] = useState<Location.LocationObject | null>(null);

  useEffect(() => {
    loadProperties();
    getUserLocation();
  }, []);

  useEffect(() => {
    // If propertyId is passed, focus on that property
    if (params.propertyId && properties.length > 0) {
      const property = properties.find((p) => p._id === params.propertyId);
      if (property) {
        focusOnProperty(property);
      }
    }
  }, [params.propertyId, properties]);

  const loadProperties = async () => {
    await fetchProperties();
  };

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.log('Location permission denied');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setUserLocation(location);
      setRegion({
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    }
  };

  const focusOnProperty = (property: Property) => {
    const coords = property.geometry.coordinates[0];
    if (coords && coords.length > 0) {
      const lats = coords.map((c) => c[1]);
      const lngs = coords.map((c) => c[0]);
      const centerLat = (Math.min(...lats) + Math.max(...lats)) / 2;
      const centerLng = (Math.min(...lngs) + Math.max(...lngs)) / 2;

      mapRef.current?.animateToRegion({
        latitude: centerLat,
        longitude: centerLng,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    }
  };

  const convertCoordinates = (coordinates: number[][][]) => {
    return coordinates[0].map((coord) => ({
      latitude: coord[1],
      longitude: coord[0],
    }));
  };

  const getPropertyCenter = (property: Property) => {
    const coords = property.geometry.coordinates[0];
    if (coords && coords.length > 0) {
      const lats = coords.map((c) => c[1]);
      const lngs = coords.map((c) => c[0]);
      return {
        latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
        longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
      };
    }
    return null;
  };

  const getPlusCode = (property: Property) => {
    const plusCode = property.properties.plus_code;
    if (!plusCode) return 'No Plus Code';
    
    if (typeof plusCode === 'string') {
      return plusCode;
    }
    
    return plusCode.compound_code || plusCode.global_code;
  };

  const handleAddProperty = () => {
    router.push('/modal');
  };

  if (isLoading && properties.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#2f95dc" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={region}
        showsUserLocation
        showsMyLocationButton
      >
        {properties.map((property) => {
          const center = getPropertyCenter(property);
          if (!center) return null;

          return (
            <React.Fragment key={property._id}>
              {/* Polygon for property boundary */}
              <Polygon
                coordinates={convertCoordinates(property.geometry.coordinates)}
                fillColor="rgba(47, 149, 220, 0.2)"
                strokeColor="rgba(47, 149, 220, 0.8)"
                strokeWidth={2}
              />

              {/* Marker at property center */}
              <Marker coordinate={center}>
                <View style={styles.markerContainer}>
                  <Ionicons name="location" size={32} color="#2f95dc" />
                </View>
                <Callout>
                  <View style={styles.callout}>
                    <Text style={styles.calloutTitle}>
                      {property.properties.nom_tema ||
                        property.properties.cod_imovel ||
                        'Property'}
                    </Text>
                    <Text style={styles.calloutText}>
                      {property.properties.municipio || 'Unknown location'}
                    </Text>
                    <Text style={styles.calloutCode}>{getPlusCode(property)}</Text>
                  </View>
                </Callout>
              </Marker>
            </React.Fragment>
          );
        })}
      </MapView>

      <TouchableOpacity style={styles.fab} onPress={handleAddProperty}>
        <Ionicons name="add" size={24} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  map: {
    flex: 1,
  },
  markerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  callout: {
    padding: 10,
    minWidth: 200,
  },
  calloutTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  calloutText: {
    fontSize: 14,
    color: '#666',
    marginBottom: 4,
  },
  calloutCode: {
    fontSize: 12,
    color: '#2f95dc',
    fontFamily: 'monospace',
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#2f95dc',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
});

