import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Property } from '../../types';

interface PropertyCardProps {
  property: Property;
  onPress: () => void;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({ property, onPress }) => {
  const getPlusCode = () => {
    const plusCode = property.properties.plus_code;
    if (!plusCode) return 'No Plus Code';
    
    if (typeof plusCode === 'string') {
      return plusCode;
    }
    
    return plusCode.compound_code || plusCode.global_code;
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Ionicons name="location" size={24} color="#2f95dc" />
        <View style={styles.headerText}>
          <Text style={styles.title}>
            {property.properties.nom_tema || property.properties.cod_imovel || 'Property'}
          </Text>
          <Text style={styles.subtitle}>
            {property.properties.municipio || 'Unknown location'}
          </Text>
        </View>
      </View>
      
      <View style={styles.details}>
        <View style={styles.detailRow}>
          <Ionicons name="code-outline" size={16} color="#666" />
          <Text style={styles.detailText}>{getPlusCode()}</Text>
        </View>
        
        {property.properties.num_area && (
          <View style={styles.detailRow}>
            <Ionicons name="resize-outline" size={16} color="#666" />
            <Text style={styles.detailText}>
              {property.properties.num_area.toFixed(2)} ha
            </Text>
          </View>
        )}
        
        {property.properties.ind_status && (
          <View style={styles.detailRow}>
            <Ionicons name="information-circle-outline" size={16} color="#666" />
            <Text style={styles.detailText}>{property.properties.ind_status}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  headerText: {
    marginLeft: 12,
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  subtitle: {
    fontSize: 14,
    color: '#666',
    marginTop: 2,
  },
  details: {
    gap: 8,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 14,
    color: '#666',
  },
});

