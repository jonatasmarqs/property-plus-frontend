import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PropertyFormData } from '../../types';
import { geocodeAddress, decodePlusCode, isValidPlusCode, formatPlusCode } from '../../services/geocoding';

interface PropertyFormProps {
  initialData?: PropertyFormData;
  onSubmit: (data: any) => Promise<void>;
  onCancel: () => void;
}

export const PropertyForm: React.FC<PropertyFormProps> = ({
  initialData,
  onSubmit,
  onCancel,
}) => {
  const [formData, setFormData] = useState<PropertyFormData>(
    initialData || {
      name: '',
      address: '',
      plus_code: '',
      municipio: '',
      cod_estado: '',
      num_area: 0,
    }
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isGeocoding, setIsGeocoding] = useState(false);

  const handleGeocodeAddress = async () => {
    if (!formData.address) {
      Alert.alert('Error', 'Please enter an address first');
      return;
    }

    setIsGeocoding(true);
    try {
      const result = await geocodeAddress(formData.address);
      if (result && result.plus_code) {
        setFormData({
          ...formData,
          plus_code: result.plus_code.global_code,
        });
        Alert.alert('Success', 'Plus Code generated from address');
      } else {
        Alert.alert('Error', 'Could not generate Plus Code from address');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to geocode address');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleValidatePlusCode = async () => {
    if (!formData.plus_code) {
      Alert.alert('Error', 'Please enter a Plus Code first');
      return;
    }

    const formatted = formatPlusCode(formData.plus_code);
    
    if (!isValidPlusCode(formatted)) {
      Alert.alert('Error', 'Invalid Plus Code format');
      return;
    }

    setIsGeocoding(true);
    try {
      const result = await decodePlusCode(formatted);
      if (result) {
        setFormData({
          ...formData,
          plus_code: formatted,
          address: result.formatted_address,
        });
        Alert.alert('Success', 'Plus Code is valid and address retrieved');
      } else {
        Alert.alert('Error', 'Could not decode Plus Code');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to validate Plus Code');
    } finally {
      setIsGeocoding(false);
    }
  };

  const handleSubmit = async () => {
    if (!formData.plus_code) {
      Alert.alert('Error', 'Plus Code is required');
      return;
    }

    setIsLoading(true);
    try {
      // Decode Plus Code to get coordinates
      const result = await decodePlusCode(formData.plus_code);
      if (!result) {
        Alert.alert('Error', 'Invalid Plus Code');
        return;
      }

      const { lat, lng } = result.geometry.location;

      // Create property data
      const propertyData = {
        type: 'Feature',
        geometry: {
          type: 'Polygon',
          coordinates: [
            [
              [lng - 0.001, lat - 0.001],
              [lng + 0.001, lat - 0.001],
              [lng + 0.001, lat + 0.001],
              [lng - 0.001, lat + 0.001],
              [lng - 0.001, lat - 0.001],
            ],
          ],
        },
        properties: {
          nom_tema: formData.name,
          municipio: formData.municipio,
          cod_estado: formData.cod_estado,
          num_area: formData.num_area,
          plus_code: {
            global_code: formData.plus_code,
            compound_code: result.plus_code?.compound_code,
            provider: 'google' as const,
          },
        },
      };

      await onSubmit(propertyData);
    } catch (error) {
      Alert.alert('Error', 'Failed to create property');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>
        {initialData ? 'Edit Property' : 'Add New Property'}
      </Text>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Property Name</Text>
        <TextInput
          style={styles.input}
          value={formData.name}
          onChangeText={(text) => setFormData({ ...formData, name: text })}
          placeholder="Enter property name"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Address</Text>
        <View style={styles.inputWithButton}>
          <TextInput
            style={[styles.input, styles.inputFlex]}
            value={formData.address}
            onChangeText={(text) => setFormData({ ...formData, address: text })}
            placeholder="Enter address"
          />
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleGeocodeAddress}
            disabled={isGeocoding}
          >
            {isGeocoding ? (
              <ActivityIndicator size="small" color="#2f95dc" />
            ) : (
              <Ionicons name="location" size={20} color="#2f95dc" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Plus Code *</Text>
        <View style={styles.inputWithButton}>
          <TextInput
            style={[styles.input, styles.inputFlex]}
            value={formData.plus_code}
            onChangeText={(text) => setFormData({ ...formData, plus_code: text })}
            placeholder="Enter Plus Code (e.g., 9FWM33GV+HQ)"
            autoCapitalize="characters"
          />
          <TouchableOpacity
            style={styles.iconButton}
            onPress={handleValidatePlusCode}
            disabled={isGeocoding}
          >
            {isGeocoding ? (
              <ActivityIndicator size="small" color="#2f95dc" />
            ) : (
              <Ionicons name="checkmark-circle" size={20} color="#4caf50" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Municipality</Text>
        <TextInput
          style={styles.input}
          value={formData.municipio}
          onChangeText={(text) => setFormData({ ...formData, municipio: text })}
          placeholder="Enter municipality"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>State Code</Text>
        <TextInput
          style={styles.input}
          value={formData.cod_estado}
          onChangeText={(text) => setFormData({ ...formData, cod_estado: text })}
          placeholder="Enter state code"
        />
      </View>

      <View style={styles.inputGroup}>
        <Text style={styles.label}>Area (hectares)</Text>
        <TextInput
          style={styles.input}
          value={formData.num_area?.toString()}
          onChangeText={(text) =>
            setFormData({ ...formData, num_area: parseFloat(text) || 0 })
          }
          placeholder="Enter area"
          keyboardType="decimal-pad"
        />
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.cancelButton]}
          onPress={onCancel}
          disabled={isLoading}
        >
          <Text style={styles.cancelButtonText}>Cancel</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.submitButton]}
          onPress={handleSubmit}
          disabled={isLoading}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.submitButtonText}>
              {initialData ? 'Update' : 'Create'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
  },
  inputWithButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  inputFlex: {
    flex: 1,
  },
  iconButton: {
    padding: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
  },
  button: {
    flex: 1,
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#f5f5f5',
  },
  submitButton: {
    backgroundColor: '#2f95dc',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#666',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
});

